interface VercelReq {
  method?: string;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default function handler(_req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');
  const providers = {
    gemini: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY),
    openai: Boolean(process.env.OPENAI_API_KEY),
    anthropic: Boolean(process.env.ANTHROPIC_API_KEY),
    groq: Boolean(process.env.GROQ_API_KEY),
  };

  const defaultProvider = providers.gemini
    ? 'gemini'
    : providers.groq
      ? 'groq'
      : providers.openai
        ? 'openai'
        : providers.anthropic
          ? 'anthropic'
          : null;

  return res.status(200).json({
    ok: true,
    proxyAvailable: true,
    defaultProvider,
    serverProviders: providers,
  });
}
