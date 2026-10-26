// Admin directory Edge Function — the only trusted path for administrator
// invitations and account management (ENVIRONMENT_VARIABLES.md, SECURITY.md 16-18).
//
// Guarantees:
// 1. Re-verifies the caller's JWT on every request.
// 2. Re-checks an active super_admin profile through RLS (user-scoped client).
// 3. Uses the service-role key only inside this function — never in the browser.
// 4. Never displays or generates passwords; Supabase Auth owns invitations.
// 5. The last-active-super-admin rule is re-checked here and enforced again by
//    the database trigger as a second line of defence.
//
// Secrets (set via `supabase secrets set`):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY  — injected automatically
//   ADMIN_DIRECTORY_ALLOWED_ORIGINS          — comma-separated browser origins
import { createClient, type User } from 'npm:@supabase/supabase-js@2';

type AdminRole = 'super_admin' | 'content_admin';

interface DirectoryMember {
  user_id: string | null;
  email: string | null;
  full_name: string | null;
  role: AdminRole | null;
  is_active: boolean;
  invitation_status: string;
  created_at: string | null;
  last_sign_in_at: string | null;
}

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(req_origin) },
  });

// ---------------------------------------------------------------------------
// CORS — restricted to the configured admin UI origins.
// ---------------------------------------------------------------------------
let req_origin: string | null = null;

function corsHeaders(origin: string | null): Record<string, string> {
  const allowed = (Deno.env.get('ADMIN_DIRECTORY_ALLOWED_ORIGINS') ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  return {
    'Access-Control-Allow-Origin': origin && allowed.includes(origin) ? origin : '',
    'Access-Control-Allow-Headers': 'authorization, content-type, apikey',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

// ---------------------------------------------------------------------------
// Request validation
// ---------------------------------------------------------------------------
interface ActionPayload {
  action: 'list' | 'invite' | 'resend_invitation' | 'change_role' | 'set_active';
  user_id?: string;
  email?: string;
  full_name?: string;
  role?: AdminRole;
  is_active?: boolean;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parsePayload(raw: unknown): ActionPayload {
  const body = (raw ?? {}) as ActionPayload;
  const validActions: ActionPayload['action'][] = [
    'list',
    'invite',
    'resend_invitation',
    'change_role',
    'set_active',
  ];

  if (!validActions.includes(body.action)) {
    throw new Error('Unknown action.');
  }

  if (body.action !== 'list' && (typeof body.user_id !== 'string' || !UUID_PATTERN.test(body.user_id))) {
    throw new Error('A valid user_id is required.');
  }

  if (body.action === 'invite') {
    if (typeof body.email !== 'string' || !EMAIL_PATTERN.test(body.email)) {
      throw new Error('A valid email address is required.');
    }
    if (typeof body.full_name !== 'string' || body.full_name.trim().length < 1 || body.full_name.trim().length > 120) {
      throw new Error('A full name of 1-120 characters is required.');
    }
  }

  if ((body.action === 'invite' || body.action === 'change_role') &&
      body.role !== 'super_admin' && body.role !== 'content_admin') {
    throw new Error('role must be super_admin or content_admin.');
  }

  if (body.action === 'set_active' && typeof body.is_active !== 'boolean') {
    throw new Error('is_active must be a boolean.');
  }

  return body;
}

// ---------------------------------------------------------------------------
// Last-active-super-admin guard (mirrored by the database trigger).
// ---------------------------------------------------------------------------
async function assertNotLastActiveSuperAdmin(
  service: ReturnType<typeof createClient>,
  targetUserId: string,
): Promise<void> {
  const { data: target } = await service
    .from('admin_profiles')
    .select('role, is_active')
    .eq('id', targetUserId)
    .maybeSingle();

  if (!target?.is_active || target.role !== 'super_admin') {
    return;
  }

  const { count } = await service
    .from('admin_profiles')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'super_admin')
    .eq('is_active', true)
    .neq('id', targetUserId);

  if ((count ?? 0) === 0) {
    throw new Error('Cannot demote or deactivate the last active super administrator.');
  }
}

// ---------------------------------------------------------------------------
// Directory listing: merges admin_profiles with Auth Admin data.
// ---------------------------------------------------------------------------
async function listDirectory(
  service: ReturnType<typeof createClient>,
): Promise<DirectoryMember[]> {
  const [{ data: profiles }, { data: invitations }, { data: users, error: usersError }] =
    await Promise.all([
      service.from('admin_profiles').select('id, full_name, role, is_active, invitation_status, created_at'),
      service.from('admin_invitations').select('auth_user_id, email_normalized, status, expires_at').eq('status', 'pending'),
      service.auth.admin.listUsers(),
    ]);

  if (usersError) {
    throw new Error(`Auth listing failed: ${usersError.message}`);
  }

  const usersById = new Map<string, User>(
    (users?.users ?? []).map((user) => [user.id, user]),
  );
  const invitesByUser = new Map(
    (invitations ?? []).filter((row) => row.auth_user_id).map((row) => [row.auth_user_id as string, row]),
  );

  const members: DirectoryMember[] = (profiles ?? []).map((profile) => {
    const user = usersById.get(profile.id);
    const invitation = invitesByUser.get(profile.id);
    const pendingExpired =
      invitation && invitation.expires_at && new Date(invitation.expires_at) < new Date();

    return {
      user_id: profile.id,
      email: user?.email ?? invitation?.email_normalized ?? null,
      full_name: profile.full_name,
      role: profile.role,
      is_active: profile.is_active,
      invitation_status: pendingExpired ? 'expired' : profile.invitation_status,
      created_at: profile.created_at,
      last_sign_in_at: user?.last_sign_in_at ?? null,
    };
  });

  // Invited but not-yet-accepted users without a profile row still show up.
  for (const invitation of invitations ?? []) {
    if (invitation.auth_user_id && !members.some((m) => m.user_id === invitation.auth_user_id)) {
      const user = usersById.get(invitation.auth_user_id as string);
      const expired = invitation.expires_at && new Date(invitation.expires_at) < new Date();

      members.push({
        user_id: invitation.auth_user_id,
        email: invitation.email_normalized ?? user?.email ?? null,
        full_name: null,
        role: null,
        is_active: false,
        invitation_status: expired ? 'expired' : 'pending',
        created_at: user?.created_at ?? null,
        last_sign_in_at: null,
      });
    }
  }

  return members;
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------
Deno.serve(async (request: Request): Promise<Response> => {
  req_origin = request.headers.get('Origin');

  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders(req_origin) });
  }

  try {
    if (request.method !== 'POST') {
      return json({ error: 'Method not allowed.' }, 405);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !serviceRoleKey) {
      return json({ error: 'Function is not configured.' }, 500);
    }

    // 1+2: verify the caller's JWT and super-admin role through RLS.
    const authHeader = request.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return json({ error: 'Missing bearer token.' }, 401);
    }

    const userClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY') ?? '', {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData.user) {
      return json({ error: 'Invalid or expired token.' }, 401);
    }

    const { data: callerProfile, error: profileError } = await userClient
      .from('admin_profiles')
      .select('role, is_active')
      .eq('id', userData.user.id)
      .maybeSingle();

    if (profileError || !callerProfile?.is_active || callerProfile.role !== 'super_admin') {
      return json({ error: 'Forbidden.' }, 403);
    }

    // 3: the service-role client lives only inside this function.
    const service = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const payload = await request.json().then(parsePayload).catch(() => {
      throw new Error('Invalid JSON body.');
    });

    switch (payload.action) {
      case 'list': {
        return json({ members: await listDirectory(service) });
      }

      case 'invite': {
        const email = payload.email!.trim().toLowerCase();
        const fullName = payload.full_name!.trim();

        const { data: existingProfile } = await service
          .from('admin_profiles')
          .select('id')
          .eq('id', payload.user_id!)
          .maybeSingle();

        if (existingProfile) {
          return json({ error: 'This account already has an administrator profile.' }, 409);
        }

        const { data: inviteData, error: inviteError } = await service.auth.admin.inviteUserByEmail(
          email,
          { data: { full_name: fullName } },
        );

        if (inviteError || !inviteData.user) {
          return json({ error: inviteError?.message ?? 'Invitation failed.' }, 400);
        }

        await service.from('admin_profiles').insert({
          id: inviteData.user.id,
          full_name: fullName,
          role: payload.role!,
          is_active: false,
          invitation_status: 'pending',
        });

        await service.from('admin_invitations').insert({
          email_normalized: email,
          full_name: fullName,
          role: payload.role!,
          status: 'pending',
          invited_by: userData.user.id,
          auth_user_id: inviteData.user.id,
        });

        return json({ ok: true, user_id: inviteData.user.id }, 201);
      }

      case 'resend_invitation': {
        const { data: targetUser, error: targetError } = await service.auth.admin.getUserById(
          payload.user_id!,
        );
        if (targetError || !targetUser.user) {
          return json({ error: 'Administrator account not found.' }, 404);
        }

        if (targetUser.user.last_sign_in_at) {
          return json(
            { error: 'This administrator has already signed in. Ask them to use password reset instead.' },
            409,
          );
        }

        // Capture state before deletion: deleting the Auth identity cascades the
        // admin_profiles row away and nulls admin_invitations.auth_user_id.
        const [{ data: profile }, { data: invitation }] = await Promise.all([
          service.from('admin_profiles').select('full_name, role').eq('id', payload.user_id!).maybeSingle(),
          service
            .from('admin_invitations')
            .select('id, email_normalized')
            .eq('auth_user_id', payload.user_id!)
            .maybeSingle(),
        ]);

        // Re-invitation: recreate the Auth identity so Supabase sends a fresh
        // invitation email. The user has never signed in, so nothing is lost.
        await service.auth.admin.deleteUser(payload.user_id!);

        const { data: inviteData, error: inviteError } = await service.auth.admin.inviteUserByEmail(
          invitation?.email_normalized ?? targetUser.user.email!,
          { data: { full_name: profile?.full_name ?? '' } },
        );
        if (inviteError || !inviteData.user) {
          return json({ error: inviteError?.message ?? 'Re-invitation failed.' }, 400);
        }

        const fullName = profile?.full_name ?? '';
        const role: AdminRole = profile?.role === 'super_admin' ? 'super_admin' : 'content_admin';

        const { error: profileInsertError } = await service.from('admin_profiles').insert({
          id: inviteData.user.id,
          full_name: fullName,
          role,
          is_active: false,
          invitation_status: 'pending',
        });
        if (profileInsertError) {
          return json({ error: profileInsertError.message }, 400);
        }

        if (invitation) {
          await service
            .from('admin_invitations')
            .update({ auth_user_id: inviteData.user.id, status: 'pending' })
            .eq('id', invitation.id);
        } else {
          await service.from('admin_invitations').insert({
            email_normalized: (invitation?.email_normalized ?? targetUser.user.email!).toLowerCase(),
            full_name: fullName,
            role,
            status: 'pending',
            invited_by: userData.user.id,
            auth_user_id: inviteData.user.id,
          });
        }

        return json({ ok: true, user_id: inviteData.user.id });
      }

      case 'change_role': {
        await assertNotLastActiveSuperAdmin(service, payload.user_id!);

        const { error } = await service
          .from('admin_profiles')
          .update({ role: payload.role! })
          .eq('id', payload.user_id!);

        if (error) {
          return json({ error: error.message }, 400);
        }
        return json({ ok: true });
      }

      case 'set_active': {
        await assertNotLastActiveSuperAdmin(service, payload.user_id!);

        const { error } = await service
          .from('admin_profiles')
          .update({ is_active: payload.is_active! })
          .eq('id', payload.user_id!);

        if (error) {
          return json({ error: error.message }, 400);
        }
        return json({ ok: true });
      }

      default: {
        return json({ error: 'Unhandled action.' }, 400);
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected error.';
    return json({ error: message }, 400);
  }
});
