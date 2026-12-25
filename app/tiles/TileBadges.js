import { deriveSpecs } from '../../lib/tiles/specs';

const COLORS = {
  PORCELAIN: '#0b6b4f',
  'DOUBLE CHARGE': '#7a3db8',
  'FULL-BODY': '#a8321f',
  CERAMIC: '#8a6a12'
};

const pill = (bg) => ({
  background: bg,
  color: '#fff',
  fontSize: 10.5,
  fontWeight: 800,
  padding: '3px 8px',
  borderRadius: 20,
  whiteSpace: 'nowrap'
});

const soft = {
  background: '#f4efe4',
  color: '#3d3526',
  fontSize: 10.5,
  fontWeight: 700,
  padding: '3px 8px',
  borderRadius: 6
};

export default function TileBadges({ product }) {
  const spec = deriveSpecs(product.body_type || 'Ceramic Red Body', product.size_label || product.size_code || '');
  const thick = product.thickness_mm || spec.thickness;
  const faces = product.random_faces || spec.faces;
  const label = spec.group === 'CERAMIC'
    ? 'Ceramic Body'
    : spec.group === 'PORCELAIN'
    ? 'Porcelain GVT/PGVT'
    : product.body_type;
  const heavy = Number(thick) >= 20 ? `${thick}mm Heavy Outdoor` : `${thick}mm`;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, margin: '6px 0' }}>
      <span style={pill(COLORS[spec.group] || '#0b6b4f')}>{label}</span>
      {product.design_code && <span style={soft}>Code: {product.design_code}</span>}
      <span style={soft}>{heavy}</span>
      <span style={soft}>{product.grade || spec.grade}</span>
      <span style={soft}>Water Abs. {product.water_absorption || spec.water}</span>
      {faces > 1 && <span style={soft}>{faces} Random Faces</span>}
      {product.verified && <span style={pill('#1a56db')}>Verified Factory</span>}
    </div>
  );
}
