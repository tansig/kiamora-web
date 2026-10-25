import { parsePublicEnv } from './public-env';

const validEnv = {
  PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
  PUBLIC_SUPABASE_ANON_KEY: 'anon-key-value',
  PUBLIC_SITE_URL: 'https://kiamora.example',
  PUBLIC_WHATSAPP_NUMBER: '919999999999',
};

describe('parsePublicEnv', () => {
  it('accepts a complete environment without issues or warnings', () => {
    const report = parsePublicEnv(validEnv);
    expect(report.env.PUBLIC_SUPABASE_URL).toBe('https://example.supabase.co');
    expect(report.issues).toEqual([]);
    expect(report.warnings).toEqual([]);
  });

  it('reports warnings for expected values that are still empty', () => {
    const report = parsePublicEnv({
      PUBLIC_SUPABASE_URL: '',
      PUBLIC_SUPABASE_ANON_KEY: '',
      PUBLIC_SITE_URL: '',
      PUBLIC_WHATSAPP_NUMBER: '',
    });
    expect(report.issues).toEqual([]);
    expect(report.warnings.length).toBe(3);
  });

  it('reports an issue for a malformed Supabase URL without throwing', () => {
    const report = parsePublicEnv({ ...validEnv, PUBLIC_SUPABASE_URL: 'not-a-url' });
    expect(report.issues[0]).toContain('PUBLIC_SUPABASE_URL');
  });

  it('reports an issue for a WhatsApp number with non-digit characters', () => {
    const report = parsePublicEnv({ ...validEnv, PUBLIC_WHATSAPP_NUMBER: '+91 99999 99999' });
    expect(report.issues[0]).toContain('PUBLIC_WHATSAPP_NUMBER');
  });
});
