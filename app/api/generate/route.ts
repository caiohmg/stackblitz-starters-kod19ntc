import Replicate from 'replicate';
import { NextRequest, NextResponse } from 'next/server';

const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });

export async function POST(req: NextRequest) {
  const { prompt, aspectRatio, style } = await req.json();

  if (!prompt?.trim()) {
    return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
  }

  if (!process.env.REPLICATE_API_TOKEN) {
    return NextResponse.json({ error: 'Replicate API token not configured' }, { status: 500 });
  }

  const stylePrompts: Record<string, string> = {
    photorealistic: 'photorealistic, highly detailed, 8k resolution, professional photography',
    artistic: 'artistic, painterly, expressive brushstrokes, fine art',
    digital: 'digital art, vivid colors, sharp details, trending on artstation',
    anime: 'anime style, manga, vibrant, detailed linework',
    cinematic: 'cinematic, dramatic lighting, film grain, movie still',
  };

  const ratioMap: Record<string, string> = {
    '1:1': '1:1',
    '16:9': '16:9',
    '9:16': '9:16',
    '4:3': '4:3',
    '3:4': '3:4',
  };

  const enhancedPrompt = stylePrompts[style]
    ? `${prompt}, ${stylePrompts[style]}`
    : prompt;

  try {
    const output = await replicate.run(
      'black-forest-labs/flux-schnell',
      {
        input: {
          prompt: enhancedPrompt,
          aspect_ratio: ratioMap[aspectRatio] ?? '1:1',
          num_outputs: 1,
          output_format: 'webp',
          output_quality: 90,
        },
      }
    );

    const images = Array.isArray(output) ? output : [output];
    return NextResponse.json({ images });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Generation failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
