window.POLL_CONFIG = {
  SUPABASE_URL: 'https://bgarzfgbkzztofmoungp.supabase.co',
  SUPABASE_KEY: 'sb_publishable_tCtunIBsR9ZH87u1Izl3Bw_BepDCR6L',
  STORAGE_KEYS: {
    LOGO: 'tms_voting_logo_2569'
  },
  TOPICS: [
    {
      id: 'dept_delivery',
      group: 'ดาวของแต่ละแผนก',
      title: 'ดาวแผนก จัดส่ง',
      subtitle: 'เลือกคนที่คุณต้องการโหวตในแผนกจัดส่ง',
      type: 'choice',
      icon: 'fa-truck-fast',
      accent: 'sky',
      options: ['พี่ดำ', 'พี่ปาน', 'พี่โฟล์ค', 'พี่เบ้นซ์', 'พี่ปอม']
    },
    {
      id: 'dept_service',
      group: 'ดาวของแต่ละแผนก',
      title: 'ดาวแผนก Service/สอบเทียบ',
      subtitle: 'เลือกคนที่คุณต้องการโหวตในแผนก Service/สอบเทียบ',
      type: 'choice',
      icon: 'fa-screwdriver-wrench',
      accent: 'indigo',
      options: ['พี่พี', 'พี่แป๋ว', 'พี่โชค', 'พี่ไบร์ท', 'พี่บุ๊ค', 'บอล']
    },
    {
      id: 'dept_sales',
      group: 'ดาวของแต่ละแผนก',
      title: 'ดาวแผนก Sales',
      subtitle: 'เลือกคนที่คุณต้องการโหวตในแผนก Sales',
      type: 'choice',
      icon: 'fa-briefcase',
      accent: 'emerald',
      options: ['พี่ชัช', 'พี่เฟิร์ส', 'พี่เฟรนด์', 'พี่น้ำหวาน', 'พี่ต่าย', 'พี่จี', 'แบม', 'เตย']
    },
    {
      id: 'dept_account',
      group: 'ดาวของแต่ละแผนก',
      title: 'ดาวแผนก Account',
      subtitle: 'เลือกคนที่คุณต้องการโหวตในแผนก Account',
      type: 'choice',
      icon: 'fa-calculator',
      accent: 'amber',
      options: ['พี่กุ๊ก', 'พี่ต่าย', 'พี่แอน']
    },
    {
      id: 'dept_admin',
      group: 'ดาวของแต่ละแผนก',
      title: 'ดาวแผนก Admin',
      subtitle: 'เลือกคนที่คุณต้องการโหวตในแผนก Admin',
      type: 'choice',
      icon: 'fa-headset',
      accent: 'violet',
      options: ['พี่ตู่', 'พี่ยุทธ', 'พี่เก้า', 'พี่มิน', 'พี่นิ่ม']
    },
    {
      id: 'star_male',
      group: 'ดาวประจำบริษัท',
      title: 'ดาวไทยเมโทร ชาย',
      subtitle: 'พิมพ์ชื่อคนที่คุณต้องการโหวต (เก็บผลจากชื่อที่ได้คะแนนเยอะที่สุด)',
      type: 'text',
      icon: 'fa-mars',
      accent: 'blue'
    },
    {
      id: 'star_female',
      group: 'ดาวประจำบริษัท',
      title: 'ดาวไทยเมโทร หญิง',
      subtitle: 'พิมพ์ชื่อคนที่คุณต้องการโหวต (เก็บผลจากชื่อที่ได้คะแนนเยอะที่สุด)',
      type: 'text',
      icon: 'fa-venus',
      accent: 'pink'
    },
    {
      id: 'star_villain',
      group: 'ดาวประจำบริษัท',
      title: 'ดาวร้ายไทยเมโทร',
      subtitle: 'พิมพ์ชื่อคนที่คุณต้องการโหวต (เก็บผลจากชื่อที่ได้คะแนนเยอะที่สุด)',
      type: 'text',
      icon: 'fa-masks-theater',
      accent: 'rose'
    }
  ]
};

window.POLL_UTILS = {
  _client: null,
  getSupabase() {
    if (!window.POLL_UTILS._client) {
      window.POLL_UTILS._client = window.supabase.createClient(
        window.POLL_CONFIG.SUPABASE_URL,
        window.POLL_CONFIG.SUPABASE_KEY
      );
    }
    return window.POLL_UTILS._client;
  },
  normalizeName(name) {
    return String(name || '').trim().replace(/\s+/g, ' ');
  },
  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = String(str || '');
    return div.innerHTML;
  },
  async submitVote(topicId, rawName) {
    const cleanName = window.POLL_UTILS.normalizeName(rawName);
    if (!cleanName) throw new Error('ชื่อผู้ถูกโหวตห้ามว่าง');
    const sb = window.POLL_UTILS.getSupabase();
    const { error } = await sb
      .from('poll_votes')
      .insert([{ topic_id: topicId, candidate_name: cleanName }]);
    if (error) throw error;
    return true;
  },
  async fetchAggregatedVotes() {
    const sb = window.POLL_UTILS.getSupabase();
    const allRows = [];
    const pageSize = 1000;
    let from = 0;

    while (true) {
      const { data, error } = await sb
        .from('poll_votes')
        .select('topic_id, candidate_name')
        .order('created_at', { ascending: true })
        .range(from, from + pageSize - 1);
      if (error) throw error;
      if (!data || data.length === 0) break;
      allRows.push(...data);
      if (data.length < pageSize) break;
      from += pageSize;
    }

    const votes = {};
    for (const row of allRows) {
      const tid = row.topic_id;
      const cleanName = window.POLL_UTILS.normalizeName(row.candidate_name);
      if (!tid || !cleanName) continue;
      if (!votes[tid]) votes[tid] = {};
      const existingKey = Object.keys(votes[tid]).find(
        k => k.toLowerCase() === cleanName.toLowerCase()
      );
      if (existingKey) {
        votes[tid][existingKey] += 1;
      } else {
        votes[tid][cleanName] = 1;
      }
    }
    return votes;
  },
  async clearAllVotes() {
    const sb = window.POLL_UTILS.getSupabase();
    const { error } = await sb
      .from('poll_votes')
      .delete()
      .not('id', 'is', null);
    if (error) throw error;
    return true;
  }
};
