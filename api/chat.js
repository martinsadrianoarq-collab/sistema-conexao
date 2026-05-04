import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Apenas POST');

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  
  // Aqui você cola aquele prompt inteiro que testamos antes:
  const instrucoesSistema = `Você é o Assistente Virtual do "Ministério Conexão"... (COLE SEU PROMPT AQUI). Responda APENAS com o JSON, sem nenhuma outra palavra.`;
  
  const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      systemInstruction: instrucoesSistema 
  });

  try {
    const result = await model.generateContent(req.body.mensagem);
    const texto = result.response.text();
    
    // Limpa o texto para garantir que é um JSON
    const jsonLimpo = texto.replace(/```json/g, '').replace(/
```/g, '').trim();
    const dados = JSON.parse(jsonLimpo);

    // Salva na planilha via SheetDB
    await fetch(process.env.SHEETDB_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: dados })
    });

    res.status(200).json({ resposta_assistente: "Que bênção! Seu registro foi salvo com sucesso no nosso banco de dados do Ministério." });
  } catch (error) {
    res.status(500).json({ resposta_assistente: "Houve um erro técnico, mas não desista! Tente novamente." });
  }
}