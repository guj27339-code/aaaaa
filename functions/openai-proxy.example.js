// Пример serverless-функции для подключения реального ИИ.
// Это НЕ работает на GitHub Pages, потому что Pages статический.
// Подойдёт для Vercel/Netlify/Cloudflare Workers после небольшой адаптации.
// Никогда не вставляйте OPENAI_API_KEY прямо в browser JS.

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { message, context } = request.body || {};
  if (!message) {
    response.status(400).json({ error: 'message is required' });
    return;
  }

  const aiResponse = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-4.1-mini',
      input: [
        { role: 'system', content: 'Ты помощник сервиса Бизнес-Навигатор. Отвечай кратко, практично, на русском. Не давай юридических гарантий.' },
        { role: 'user', content: `${context || ''}\n\nВопрос пользователя: ${message}` }
      ]
    })
  });

  if (!aiResponse.ok) {
    const errorText = await aiResponse.text();
    response.status(500).json({ error: errorText });
    return;
  }

  const data = await aiResponse.json();
  const answer = data.output_text || 'Не получилось получить ответ.';
  response.status(200).json({ answer });
}
