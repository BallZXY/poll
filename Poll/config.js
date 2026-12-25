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
  async submitVotesBatch(entries) {
    const rows = (entries || [])
      .map(e => ({
        topic_id: e.topicId,
        candidate_name: window.POLL_UTILS.normalizeName(e.name)
      }))
      .filter(r => r.topic_id && r.candidate_name);
    if (rows.length === 0) throw new Error('กรุณาตอบอย่างน้อย 1 หัวข้อ');
    const sb = window.POLL_UTILS.getSupabase();
    const { error } = await sb.from('poll_votes').insert(rows);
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
  },
  async fetchTopics() {
    const sb = window.POLL_UTILS.getSupabase();
    try {
      const { data, error } = await sb
        .from('poll_topics')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (error) throw error;

      const dbRows = data || [];
      const hiddenIds = new Set(dbRows.filter(r => r.is_active === false).map(r => r.id));

      const dbTopics = dbRows
        .filter(row => row.is_active !== false)
        .map(row => ({
          id: row.id,
          group: row.group_name || 'คำถามเพิ่มเติม',
          title: row.title,
          subtitle: row.subtitle || '',
          type: row.type === 'choice' ? 'choice' : 'text',
          icon: row.icon || 'fa-star',
          options: Array.isArray(row.options) ? row.options : [],
          sort_order: row.sort_order ?? 100,
          isCustom: !window.POLL_CONFIG.TOPICS.some(t => t.id === row.id)
        }));

      // Merge: default topics + any new/custom topics from DB (DB overrides same id, hiddenIds removed)
      const byId = new Map();
      window.POLL_CONFIG.TOPICS.forEach((t, idx) => {
        if (!hiddenIds.has(t.id)) {
          byId.set(t.id, { ...t, sort_order: idx + 1, isCustom: false });
        }
      });
      dbTopics.forEach(t => {
        byId.set(t.id, t);
      });
      return Array.from(byId.values()).sort((a, b) => (a.sort_order ?? 100) - (b.sort_order ?? 100));
    } catch (err) {
      console.warn('Fallback to default TOPICS:', err?.message || err);
      return window.POLL_CONFIG.TOPICS.map((t, idx) => ({ ...t, sort_order: idx + 1, isCustom: false }));
    }
  },
  async createTopic({ title, group, type, options }) {
    const sb = window.POLL_UTILS.getSupabase();
    const cleanTitle = window.POLL_UTILS.normalizeName(title);
    if (!cleanTitle) throw new Error('กรุณาระบุชื่อคำถาม');
    const cleanGroup = window.POLL_UTILS.normalizeName(group) || 'คำถามเพิ่มเติม';
    const cleanType = type === 'choice' ? 'choice' : 'text';
    const cleanOptions = cleanType === 'choice'
      ? (options || []).map(o => window.POLL_UTILS.normalizeName(o)).filter(Boolean)
      : [];
    if (cleanType === 'choice' && cleanOptions.length === 0) {
      throw new Error('กรุณาระบุตัวเลือกอย่างน้อย 1 ชื่อ');
    }
    const id = 'q_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    const subtitle = cleanType === 'choice'
      ? 'เลือกคนที่คุณต้องการโหวต'
      : 'พิมพ์ชื่อคนที่คุณต้องการโหวต (เก็บผลจากชื่อที่ได้คะแนนเยอะที่สุด)';

    const { data, error } = await sb
      .from('poll_topics')
      .insert([{
        id,
        group_name: cleanGroup,
        title: cleanTitle,
        subtitle,
        type: cleanType,
        options: cleanOptions,
        icon: cleanType === 'choice' ? 'fa-list-check' : 'fa-pen-nib',
        sort_order: 100
      }])
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  async deleteTopic(topic) {
    const sb = window.POLL_UTILS.getSupabase();
    if (topic.isCustom) {
      const { error } = await sb
        .from('poll_topics')
        .delete()
        .eq('id', topic.id);
      if (error) throw error;
    } else {
      const { error } = await sb
        .from('poll_topics')
        .upsert([{
          id: topic.id,
          group_name: topic.group || 'หัวข้อหลัก',
          title: topic.title,
          subtitle: topic.subtitle || '',
          type: topic.type === 'choice' ? 'choice' : 'text',
          options: Array.isArray(topic.options) ? topic.options : [],
          icon: topic.icon || 'fa-star',
          sort_order: topic.sort_order ?? 1,
          is_active: false
        }], { onConflict: 'id' });
      if (error) throw error;
    }
    return true;
  }
};
