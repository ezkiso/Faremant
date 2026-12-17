import { ImageResponse } from 'next/og';

export const alt = 'FAREMANT SPA: equipamiento médico en acero inoxidable';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        position: 'relative',
        display: 'flex',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        padding: '72px',
        color: '#ffffff',
        background: 'linear-gradient(135deg, #0A1F44 0%, #173B6D 100%)',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <div
        style={{
          position: 'absolute',
          right: '-120px',
          bottom: '-270px',
          width: '650px',
          height: '650px',
          border: '2px solid #31527D',
          borderRadius: '50%',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: '-40px',
          bottom: '-190px',
          width: '480px',
          height: '480px',
          border: '2px solid #31527D',
          borderRadius: '50%',
        }}
      />
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div style={{ width: '12px', height: '54px', borderRadius: '8px', background: '#2AA7C9' }} />
          <div style={{ fontSize: '32px', fontWeight: 700, letterSpacing: '2px' }}>FAREMANT SPA</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '900px' }}>
          <div style={{ fontSize: '66px', fontWeight: 700, lineHeight: 1.05 }}>Equipamiento médico</div>
          <div style={{ marginTop: '8px', fontSize: '66px', fontWeight: 700, lineHeight: 1.05, color: '#8EE0F1' }}>
            en acero inoxidable
          </div>
          <div style={{ marginTop: '28px', fontSize: '26px', color: '#D5E2F2' }}>
            Catálogo clínico para hospitales, clínicas y centros de salud en Chile
          </div>
        </div>
        <div style={{ width: '74px', height: '6px', borderRadius: '3px', background: '#2AA7C9' }} />
      </div>
    </div>,
    size,
  );
}
