const mk = (a) => a.map((r) => { const [id, name, role, m, y] = r.split('|'); return { id, name, role, m: Number(m), y: Number(y) }; });

export const CRICKET_POLLS = {
  'Indian ODI Captain': mk([
    'msd|MS Dhoni|2011 WC & 2013 CT Winner|18400|215000',
    'rohit|Rohit Sharma|2025 CT Winner & 2023 WC Final|15200|188000',
    'virat|Virat Kohli|Highest Bilateral Win %|14900|195000',
    'kapil|Kapil Dev|1983 World Cup Winner|8200|94000',
    'dada|Sourav Ganguly|2002 NatWest & 2003 WC Final|7100|81000',
    'azhar|M. Azharuddin|3 ODI World Cups Captain|3200|36000',
    'dravid|Rahul Dravid|2007 WC Captain|2900|34000',
    'sachin|Sachin Tendulkar|Master Blaster Captain|4100|49000'
  ]),
  'World Captain': mk([
    'msd_w|MS Dhoni (IND 🇮🇳)|All 3 ICC Trophies|19500|240000',
    'ponting|Ricky Ponting (AUS 🇦🇺)|2x ODI WC & 2x CT Winner|14100|162000',
    'cummins|Pat Cummins (AUS 🇦🇺)|2023 ODI WC & WTC Winner|9800|112000',
    'lloyd|Clive Lloyd (WI 🌴)|1975 & 1979 WC Winner|6400|75000',
    'waugh|Steve Waugh (AUS 🇦🇺)|1999 WC Winner|5100|61000',
    'kane|Kane Williamson (NZ 🇳🇿)|2021 WTC Winner|7300|84000',
    'morgan|Eoin Morgan (ENG 🏴󠁧󠁢󠁥󠁮󠁧󠁿)|2019 WC Winner|4800|55000',
    'imran|Imran Khan (PAK 🇵🇰)|1992 WC Winner|4500|52000'
  ]),
  'Best IPL Captain': mk([
    'dhoni_i|MS Dhoni (CSK 🦁)|5x IPL & 2x CLT20 Champion|22100|265000',
    'rohit_i|Rohit Sharma (MI 💙)|5x IPL Champion|19800|238000',
    'gg_i|Gautam Gambhir (KKR 💜)|2x IPL Champion Captain|8400|96000',
    'hardik|Hardik Pandya (GT/MI)|2022 IPL Champion|6200|71000'
  ]),
  'Best Coach': mk([
    'dravid_c|Rahul Dravid|2024 T20 WC Champion Coach|14500|172000',
    'gambhir_c|Gautam Gambhir|2025 Champions Trophy Coach|13800|164000',
    'shastri|Ravi Shastri|2x BGT Australia Series Win|11200|131000',
    'kirsten|Gary Kirsten|2011 ODI WC Champion Coach|12600|149000'
  ]),
  'Big Franchise': mk([
    'csk|Chennai Super Kings (CSK)|Yellow Army • 5x Titles|24500|290000',
    'mi|Mumbai Indians (MI)|MI Paltan • 5x Titles|21200|255000',
    'rcb|Royal Challengers (RCB)|Bold Army • Massive Fanbase|23900|282000',
    'gt|Gujarat Titans (GT)|Aava De • Gujarat Pride|12400|145000'
  ])
};

export const SCORE_TABS = {
  'T20I': '🇮🇳 IND 198/4 (20.0) vs 🇦🇺 AUS 184/8 (20.0) • India won by 14 runs (Auto-AI Live Sync)',
  'ODI': '🇮🇳 IND 312/6 (50.0) vs 🏴󠁧󠁢󠁥󠁮󠁧󠁿 ENG 289/9 (50.0) • India won by 23 runs (Auto-AI Live Sync)',
  'Test Match': '🇮🇳 IND 445 & 210/3d vs 🇿🇦 SA 268 & 192 • India won by 195 runs (ICC WTC Live)',
  'TATA IPL': '🦁 CSK 206/4 (20.0) vs 💙 MI 199/7 (20.0) • CSK won by 7 runs (Official Score Feed)',
  'India-A': '🇮🇳 IND-A 278/5 (46.2) vs 🇳🇿 NZ-A 275/9 (50.0) • India-A won by 5 wickets',
  'India Women': '👩 IND-W 176/4 (20.0) vs 🇦🇺 AUS-W 168/7 (20.0) • India Women won by 8 runs'
};
