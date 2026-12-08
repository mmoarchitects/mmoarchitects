export const config = {
  runtime: 'edge',
};

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

export default async function handler(request) {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'content-type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    if (!body || typeof body !== 'object') {
      return new Response(JSON.stringify({ success: false, error: '잘못된 요청 형식입니다.' }), {
        status: 400,
        headers: { 'content-type': 'application/json' },
      });
    }
    const str = (v) => (typeof v === 'string' ? v.trim() : '');
    const name = str(body.name);
    const location = str(body.location);
    const program = str(body.program);
    const scale = str(body.scale);
    const timeline = str(body.timeline);
    const contact = str(body.contact);
    const message = str(body.message);

    if (!contact) {
      return new Response(JSON.stringify({
        success: false,
        error: '연락처를 입력해 주세요.',
      }), {
        status: 400,
        headers: { 'content-type': 'application/json' },
      });
    }

    // Consultation type chosen inline in the essay form (value + human-readable label)
    const INTENT_LABELS = {
      'create': '신축 설계',
      'value-up': '리모델링 · 밸류업',
      'solution-legal': '용도변경 · 법규 사전 검토',
      'modular': '모듈러 건축',
      'develop': '개발 · 사업성 기획',
      'unknown': '아직 정해지지 않은 공간',
    };
    const intent = str(body.intent);
    const intentLabel = str(body.intentLabel)
      || INTENT_LABELS[intent]
      || '미지정';

    const cleanSubjectPart = (v) => v.replace(/[\r\n]+/g, ' ').trim();
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      console.warn('[EMAIL WARNING] RESEND_API_KEY is not defined in environment variables. Email dispatch is running in MOCK mode.');
      
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'RESEND_API_KEY 환경변수가 설정되지 않았습니다. 실전송을 위해서는 Vercel 대시보드에 RESEND_API_KEY를 추가해야 합니다.' 
      }), {
        status: 400,
        headers: { 'content-type': 'application/json' },
      });
    }

    // Call Resend API
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: 'MMO Inquiry <inquiry@mmoarchitects.com>',
        to: ['official@mmoarchitects.com'],
        subject: `[MMO 건축문의] [${cleanSubjectPart(intentLabel)}] ${cleanSubjectPart(name || '익명')}님${program ? ` - ${cleanSubjectPart(program)}` : ''}`,
        html: `
          <h2>새로운 건축/디자인 문의가 접수되었습니다.</h2>
          <p><strong>상담 유형:</strong> ${escapeHtml(intentLabel)}${intent ? ` (${escapeHtml(intent)})` : ''}</p>
          <p><strong>이름:</strong> ${escapeHtml(name || '-')}</p>
          <p><strong>위치/대지:</strong> ${escapeHtml(location || '-')}</p>
          <p><strong>용도/프로그램:</strong> ${escapeHtml(program || '-')}</p>
          <p><strong>규모/예산:</strong> ${escapeHtml(scale || '-')}</p>
          <p><strong>희망 완공/입주 시기:</strong> ${escapeHtml(timeline || '-')}</p>
          <p><strong>연락처:</strong> ${escapeHtml(contact)}</p>
          <br/>
          <p><strong>문의 내용:</strong></p>
          <div style="padding: 15px; border-left: 4px solid #1a1a1a; background-color: #f9f9f9; white-space: pre-wrap;">${escapeHtml(message || '-')}</div>
        `,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('[EMAIL ERROR] Resend API error response:', data);
      return new Response(JSON.stringify({ error: data.message || 'Resend API dispatch failed' }), {
        status: response.status,
        headers: { 'content-type': 'application/json' },
      });
    }

    console.log('[EMAIL DISPATCH] Forwarded successfully via Resend API:', data.id);

    return new Response(JSON.stringify({ 
      success: true, 
      message: '문의 신청서가 성공적으로 송신되었습니다. official@mmoarchitects.com으로 메일 포워딩이 완료되었습니다.' 
    }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  } catch (error) {
    console.error('[EMAIL EXCEPTION] Failed to dispatch email:', error);
    return new Response(JSON.stringify({ error: 'Internal server error processing email inquiry' }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    });
  }
}
