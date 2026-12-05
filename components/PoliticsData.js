const mk = (a) => a.map((r) => { const [id, name, sub, edu, st, v] = r.split('|'); return { id, name, sub, edu, st, v: Number(v) }; });

export function pinToState(p) {
  const s = String(p || '');
  if (/^(40|41|42|43|44)/.test(s)) return 'Maharashtra';
  if (/^(20|21|22|23|24|25|26|27|28)/.test(s)) return 'Uttar Pradesh';
  if (/^(30|31|32|33|34)/.test(s)) return 'Rajasthan';
  if (/^(45|46|47|48)/.test(s)) return 'Madhya Pradesh';
  if (/^(80|81|82|83|84|85)/.test(s)) return 'Bihar';
  if (/^(70|71|72|73|74)/.test(s)) return 'West Bengal';
  return 'Gujarat';
}

export const LISTS = {
  PM: mk(['modi|Narendra Modi|PM (BJP)|MA Pol Sci|India|46', 'rahul|Rahul Gandhi|LoP (INC)|M.Phil Cambridge|India|30', 'kejri|Arvind Kejriwal|AAP Leader|B.Tech IIT-KGP|India|14', 'nitish|Nitish Kumar|NDA Leader|B.Sc Engg|India|10']),
  CM: mk([
    'bhup|Bhupendra Patel|Gujarat CM|Diploma Civil|Gujarat|44', 'dev|Devendra Fadnavis|Maharashtra CM|LL.B, PG Mgmt|Maharashtra|38',
    'yogi|Yogi Adityanath|Uttar Pradesh CM|B.Sc Maths|Uttar Pradesh|42', 'nitishcm|Nitish Kumar|Bihar CM|B.Sc Engg|Bihar|28',
    'bhaj|Bhajan Lal Sharma|Rajasthan CM|MA Pol Sci|Rajasthan|24', 'mohan|Mohan Yadav|Madhya Pradesh CM|PhD, LL.B|Madhya Pradesh|22',
    'mamata|Mamata Banerjee|West Bengal CM|MA, LL.B|West Bengal|31', 'stalin|M. K. Stalin|Tamil Nadu CM|BA History|Tamil Nadu|29',
    'siddha|Siddaramaiah|Karnataka CM|B.Sc, LL.B|Karnataka|26', 'pinarayi|Pinarayi Vijayan|Kerala CM|BA Economics|Kerala|23',
    'revanth|Revanth Reddy|Telangana CM|BA Osmania|Telangana|25', 'naidu|N. Chandrababu Naidu|Andhra CM|MA Economics|Andhra Pradesh|33',
    'mohan_od|Mohan Charan Majhi|Odisha CM|BA, LL.B|Odisha|21', 'himanta|Himanta Biswa Sarma|Assam CM|MA, LL.B, PhD|Assam|30',
    'hemant|Hemant Soren|Jharkhand CM|12th / Mech|Jharkhand|20', 'vishnu|Vishnu Deo Sai|Chhattisgarh CM|12th Pass|Chhattisgarh|19',
    'nayab|Nayab Singh Saini|Haryana CM|BA, LL.B|Haryana|21', 'pushkar|Pushkar Singh Dhami|Uttarakhand CM|LL.B, MPM|Uttarakhand|22',
    'sukhu|Sukhvinder Sukhu|Himachal CM|BA, LL.B|Himachal|18', 'pramod|Pramod Sawant|Goa CM|BAMS Doctor|Goa|20',
    'mann|Bhagwant Mann|Punjab CM|B.Com 1st|Punjab|19', 'rekha|Rekha Gupta|Delhi CM|B.Com, LL.B|Delhi|24',
    'omar|Omar Abdullah|J&K CM|B.Com|Jammu|23', 'rangasamy|N. Rangasamy|Puducherry CM|B.Com, BL|Puducherry|16',
    'manik|Manik Saha|Tripura CM|MDS Surgeon|Tripura|17', 'biren|N. Biren Singh|Manipur CM|BA|Manipur|15',
    'conrad|Conrad Sangma|Meghalaya CM|BBA, MBA|Meghalaya|18', 'neiphiu|Neiphiu Rio|Nagaland CM|BA Pol Sci|Nagaland|16',
    'laldu|Lalduhoma|Mizoram CM|BA, Ex-IPS|Mizoram|19', 'pema|Pema Khandu|Arunachal CM|BA History|Arunachal|18',
    'golay|Prem Singh Tamang|Sikkim CM|BA|Sikkim|17'
  ]),
  MLA: mk([
    'raghav|Raghavji Patel|Gujarat • Jamnagar Rural (Krushi Mantri)|B.Com, LL.B|Gujarat|41', 'harsh|Harsh Sanghavi|Gujarat • Majura (Home Min.)|9th Pass|Gujarat|35',
    'kanu|Kanubhai Desai|Gujarat • Pardi (Finance Min.)|B.Com, CA|Gujarat|28', 'jitu|Jitu Vaghani|Gujarat • Bhavnagar West MLA|B.Com, LL.B|Gujarat|24',
    'rushikesh|Rushikesh Patel|Gujarat • Visnagar (Health Min.)|Diploma Civil|Gujarat|26', 'kunvarji|Kunvarji Bavaliya|Gujarat • Jasdan (Water Min.)|B.Sc, B.Ed|Gujarat|22',
    'rivaba|Rivaba Jadeja|Gujarat • Jamnagar North MLA|B.E. Mech|Gujarat|31', 'purushottam|Purushottam Solanki|Gujarat • Bhavnagar Rural MLA|Diploma Elec|Gujarat|23',
    'jignesh|Jignesh Mevani|Gujarat • Vadgam MLA (INC)|MA, LL.B|Gujarat|27', 'chaitar|Chaitar Vasava|Gujarat • Dediapada MLA (AAP)|BA|Gujarat|25',
    'eknath|Eknath Shinde|Maharashtra • Kopri (Dy CM)|BA YCMOU|Maharashtra|34', 'ajit|Ajit Pawar|Maharashtra • Baramati (Dy CM)|12th Com|Maharashtra|29',
    'aditya|Aaditya Thackeray|Maharashtra • Worli MLA|BA, LL.B|Maharashtra|26', 'keshav|Keshav P. Maurya|UP • Sirathu (Dy CM)|BA Hindi|Uttar Pradesh|32',
    'akhilesh|Akhilesh Yadav|UP • Karhal / LoP|M.E. Env|Uttar Pradesh|35', 'diya|Diya Kumari|Rajasthan • Vidyadhar (Dy CM)|BA Fine Arts|Rajasthan|30'
  ])
};
