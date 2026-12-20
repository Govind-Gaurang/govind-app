'use client';

import { useEffect, useState } from 'react';

const CLUSTERS = [
  { id: 'NH_8A', label: '8A National Highway, Morbi' },
  { id: 'JETPAR_ROAD', label: 'Jetpar Road, Morbi' },
  { id: 'LAKHDHIRPUR_ROAD', label: 'Lakhdhirpur Road, Morbi' },
  { id: 'RAFALESHWAR', label: 'Rafaleshwar, Morbi' },
  { id: 'THANGADH', label: 'Thangadh (Sanitary Hub)' },
  { id: 'OTHER', label: 'Other Ceramic Cluster' }
];

const ZONES = [
  { id: 'HALL', label: 'Hall / Living Room' },
  { id: 'WASHROOM', label: 'Washroom & Toilet' },
  { id: 'KITCHEN', label: 'Kitchen' },
  { id: 'STAIRCASE', label: 'Staircase (Step & Riser)' },
  { id: 'PARKING', label: 'Parking & Outdoor' },
  { id: 'ELEVATION', label: 'Exterior Elevation' }
];

const FINISHES = [
  'Glossy', 'High-Glossy', 'Carving', 'Matt', 'Sugar / Satin',
  'Rustic / Punch', 'Colour / Highlighter', 'Wooden', '3D Elevation', 'Full-Body Vitrified'
];

const SANITARY_TYPES = [
  { id: 'ONE_PIECE_CLOSET', label: 'One-Piece Closet' },
  { id: 'WALL_HUNG', label: 'Wall Hung Closet' },
  { id: 'WASH_BASIN_TABLE', label: 'Wash Basin (Table Top)' },
  { id: 'WASH_BASIN_PEDESTAL', label: 'Wash Basin (Pedestal)' },
  { id: 'URINAL', label: 'Urinal' },
  { id: 'CISTERN', label: 'Cistern' }
];

const inp = { width: '100%', padding: 11, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 14, boxSizing: 'border-box', marginTop: 4 };

export default function MorbiPartnerPage() {
  const [phone, setPhone] = useState('');
  const [factory, setFactory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  // Onboarding state
  const [bizName, setBizName] = useState('');
  const [kind, setKind] = useState('MANUFACTURER');
  const [cluster, setCluster] = useState('NH_8A');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');

  // Upload state
  const [group, setGroup] = useState('TILES');
  const [zone, setZone] = useState('HALL');
  const [sanType, setSanType] = useState('ONE_PIECE_CLOSET');

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('govind_partner_phone') : '';
    if (saved) {
      setPhone(saved);
      checkPartner(saved);
    }
  }, []);

  async function checkPartner(rawPhone) {
    const clean = String(rawPhone || phone).replace(/\D/g, '').slice(-10);
    if (clean.length !== 10) {
      setErr('Please enter a valid 10-digit mobile number.');
      return;
    }
    setBusy(true);
    setErr('');
    try {
      const r = await fetch(`/api/tiles/partner?phone=${clean}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Failed to check partner.');
      localStorage.setItem('govind_partner_phone', clean);
      setFactory(d.factory);
      setProducts(d.products || []);
      setLoaded(true);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  // 2) FormData request = Upload Tile or Sanitaryware Product
  const fd = await req.formData();
  const phone = cleanPhone(fd.get('phone'));
  if (!phone) return NextResponse.json({ error: 'Partner mobile required.' }, { status: 401 });

  const { data: factory } = await db.from('tile_factories').select('*').eq('owner_phone', phone).maybeSingle();
  if (!factory) return NextResponse.json({ error: 'Please register your factory first.' }, { status: 404 });

  const group = String(fd.get('product_group') || 'TILES').toUpperCase();
  const name = String(fd.get('name') || '').trim();
  const design_code = String(fd.get('design_code') || ('DES-' + Date.now().toString().slice(-5))).trim();
  const finish = String(fd.get('finish') || 'Glossy').trim();
  const color_family = String(fd.get('color_family') || '').trim();
  const pcs_per_box = Math.max(1, Number(fd.get('pcs_per_box') || 1));
  const sqft_per_box = Math.max(0.1, Number(fd.get('sqft_per_box') || 1));
  const kg_per_box = Math.max(0.5, Number(fd.get('kg_per_box') || 25));
  const moq_boxes = Math.max(1, Number(fd.get('moq_boxes') || 1));
  const price_per_box_inr = Math.max(1, Number(fd.get('price_per_box_inr') || 0));
  const stock_boxes = Math.max(0, Number(fd.get('stock_boxes') || 0));
  const batch_no = String(fd.get('batch_no') || 'B-01').trim();
  const shade_code = String(fd.get('shade_code') || 'S-01').trim();

  if (!name || !price_per_box_inr) {
    return NextResponse.json({ error: 'Design name and price per box are required.' }, { status: 400 });
  }

  const files = fd.getAll('faces').filter((f) => f && typeof f === 'object' && f.size > 0);
  if (files.length < 1 || files.length > 12) {
    return NextResponse.json({ error: 'Please upload 1 to 12 Clean & Cut photos.' }, { status: 400 });
  }

  let size_code = 'STD_SANITARY';
  let tile_class = 'SANITARYWARE';
  let sub_type = String(fd.get('sub_type') || 'ONE_PIECE_CLOSET').toUpperCase();
  let application_zone = 'WASHROOM';
  let thickness_mm = null;

  if (group === 'TILES') {
    const w = Number(fd.get('w') || 2);
    const h = Number(fd.get('h') || 4);
    const unit = String(fd.get('unit') || 'ft');
    const norm = normalizeSize(w, h, unit);
    size_code = norm.code;
    application_zone = String(fd.get('application_zone') || 'HALL').toUpperCase();
    tile_class = ['WALL', 'FLOOR', 'KITCHEN', 'PARKING'].includes(String(fd.get('tile_class') || '').toUpperCase())
      ? String(fd.get('tile_class')).toUpperCase()
      : (application_zone === 'KITCHEN' ? 'KITCHEN' : application_zone === 'PARKING' ? 'PARKING' : application_zone === 'WASHROOM' ? 'WALL' : 'FLOOR');
    sub_type = String(fd.get('sub_type') || 'GVT').toUpperCase();
    thickness_mm = Number(fd.get('thickness_mm') || 9);

    await db.from('tile_sizes').upsert(
      { code: norm.code, label: norm.label, width_mm: norm.width_mm, height_mm: norm.height_mm, classes: [tile_class] },
      { onConflict: 'code' }
    );
  }
  const { data: prod, error: pErr } = await db
    .from('tile_products')
    .insert({
      factory_id: factory.id,
      product_group: group,
      tile_class,
      sub_type,
      application_zone,
      name,
      design_code,
      size_code,
      thickness_mm,
      finish,
      color_family: color_family || null,
      faces_count: files.length,
      bookmatch_ready: Boolean(fd.get('bookmatch_ready')),
      is_active: true
    })
    .select()
    .single();

  if (pErr || !prod) return NextResponse.json({ error: pErr?.message || 'Could not save product.' }, { status: 500 });

  const { error: sErr } = await db.from('tile_skus').insert({
    product_id: prod.id,
    grade: String(fd.get('grade') || 'PREMIUM').toUpperCase(),
    pcs_per_box,
    sqft_per_box,
    kg_per_box,
    moq_boxes,
    price_per_box_inr,
    stock_boxes,
    batch_no,
    shade_code
  });

  if (sErr) return NextResponse.json({ error: sErr.message }, { status: 500 });

  const mediaRows = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const buf = Buffer.from(await file.arrayBuffer());
    const ext = (file.type || 'image/jpeg').split('/')[1] || 'jpg';
    const path = `${factory.id}/${prod.id}/face_${i + 1}.${ext}`;
    const { error: uErr } = await db.storage.from('tile-media').upload(path, buf, { contentType: file.type || 'image/jpeg', upsert: true });
    if (uErr) return NextResponse.json({ error: uErr.message }, { status: 500 });
    const { data: pub } = db.storage.from('tile-media').getPublicUrl(path);
    mediaRows.push({
      product_id: prod.id,
      kind: i === 0 ? 'CLEAN_CUT' : 'FACE',
      face_index: i,
      image_url: pub.publicUrl,
      sort: i
    });
  }

  await db.from('tile_media').insert(mediaRows);
  return NextResponse.json({ product: prod }, { status: 201 });
}

export async function PATCH(req) {
  const b = await req.json().catch(() => null);
  const phone = cleanPhone(b?.phone);
  const skuId = String(b?.sku_id || '').trim();
  if (!phone || !skuId) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });

  const patch = {};
  if (b.stock_boxes !== undefined) patch.stock_boxes = Math.max(0, Number(b.stock_boxes));
  if (b.price_per_box_inr !== undefined) patch.price_per_box_inr = Math.max(1, Number(b.price_per_box_inr));

  const { error } = await db.from('tile_skus').update(patch).eq('id', skuId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
