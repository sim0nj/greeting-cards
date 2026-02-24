import { CardFormData, Occasion, CardSize, ColorScheme, FontFamily, Language } from "../types";

const apiKey = (import.meta as any).env?.VITE_DOUBAO_API_KEY;

const BASE_URL = "https://ark.cn-beijing.volces.com/api/v3";
const USE_MOCK_DATA = false; // 切换到真实 API

const retryOperation = async <T>(
  operation: () => Promise<T>,
  retries = 2,
  delay = 1000
): Promise<T> => {
  try {
    return await operation();
  } catch (error) {
    if (retries > 0) {
      console.warn(`AI operation failed. Retrying... (${retries} attempts left)`);
      await new Promise((resolve) => setTimeout(resolve, delay));
      return retryOperation(operation, retries - 1, delay * 1.5);
    }
    throw error;
  }
};

const mockImages = [
  "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=birthday%20greeting%20card%20watercolor%20style&image_size=portrait_4_3",
  "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=wedding%20greeting%20card%20minimalist%20style&image_size=portrait_4_3",
  "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=new%20year%20greeting%20card%20cartoon%20style&image_size=portrait_4_3",
  "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=thank%20you%20greeting%20card%20vintage%20style&image_size=portrait_4_3"
];

const mockMessages = [
  "Wishing you a day filled with joy and laughter!",
  "May your special day be as wonderful as you are.",
  "Sending you warm wishes on this happy occasion.",
  "Hope your day is filled with love and happiness.",
  "Wishing you all the best on this special day.",
  "May your day be bright and your heart be light.",
  "Sending you good vibes and positive energy.",
  "Hope your celebration is as amazing as you are.",
  "祝你生日快乐，愿你的每一天都充满阳光和欢笑！",
  "在这个特别的日子里，愿幸福和快乐永远伴随着你！",
  "¡Que tengas un día lleno de alegría y risas!",
  "Que votre journée soit remplie de joie et de rires!"
];

const getRandomMockImage = () => {
  return mockImages[Math.floor(Math.random() * mockImages.length)];
};

const getRandomMockMessage = (language: Language) => {
  const languageMessages: Record<Language, string[]> = {
    [Language.EN]: [
      "Wishing you a day filled with joy and laughter!",
      "May your special day be as wonderful as you are.",
      "Sending you warm wishes on this happy occasion.",
      "Hope your day is filled with love and happiness."
    ],
    [Language.ZH]: [
      "祝你生日快乐，愿你的每一天都充满阳光和欢笑！",
      "在这个特别的日子里，愿幸福和快乐永远伴随着你！",
      "愿你的每一天都充满阳光和希望！",
      "祝福你，愿你的梦想都能实现！"
    ],
    [Language.ES]: [
      "¡Que tengas un día lleno de alegría y risas!",
      "¡Que tu día especial sea tan maravilloso como tú!",
      "Enviándote mejores deseos en esta feliz ocasión.",
      "¡Espero que tu día esté lleno de amor y felicidad!"
    ],
    [Language.FR]: [
      "Que votre journée soit remplie de joie et de rires!",
      "Que votre journée spéciale soit aussi merveilleuse que vous.",
      "Vous envoyant de chauds voeux en cette heureuse occasion.",
      "J'espère que votre journée sera remplie d'amour et de bonheur."
    ],
    [Language.DE]: [
      "Möge Ihr Tag voller Freude und Lachen sein!",
      "Möge Ihr besonderer Tag so wunderbar sein wie Sie.",
      "Senden Ihnen herzliche Wünsche zu diesem freudigen Anlass.",
      "Hoffentlich ist Ihr Tag voller Liebe und Glück."
    ],
    [Language.JA]: [
      "喜びと笑いで満たされた一日になりますように！",
      "あなたの特別な日が、あなたと同じくらい素晴らしいものになりますように。",
      "この幸せな機会に温かい願いを送ります。",
      "あなたの一日が愛と幸福で満たされますように。"
    ],
    [Language.KO]: [
      "기쁨과 웃음으로 가득 찬 하루가 되시길 바랍니다!",
      "당신의 특별한 날이 당신만큼이나 멋진 날이 되기를 바랍니다.",
      "이 행복한 날에 따뜻한 축복을 보냅니다.",
      "당신의 하루가 사랑과 행복으로 가득 차기를 바랍니다."
    ]
  };

  const messages = languageMessages[language] || languageMessages[Language.EN];
  return messages[Math.floor(Math.random() * messages.length)];
};

const getCardSizeDimensions = (cardSize: CardSize): string => {
  const sizeMap: Record<CardSize, string> = {
    [CardSize.SOCIAL_MEDIA]: "1024x1024",
    [CardSize.PORTRAIT]: "1024x1536",
    [CardSize.LANDSCAPE]: "1536x1024",
    [CardSize.A4_PRINT]: "2480x3508",
    [CardSize.INSTAGRAM_STORY]: "1080x1920"
  };
  return sizeMap[cardSize];
};

const getColorSchemeDescription = (colorScheme: ColorScheme): string => {
  const descriptions: Record<ColorScheme, string> = {
    [ColorScheme.WARM]: "warm colors like red, orange, yellow tones",
    [ColorScheme.COOL]: "cool colors like blue, green, purple tones",
    [ColorScheme.PASTEL]: "soft pastel colors with gentle tones",
    [ColorScheme.VIBRANT]: "vibrant and bold colors with high saturation",
    [ColorScheme.MONOCHROME]: "monochromatic color scheme with shades of one color",
    [ColorScheme.NEUTRAL]: "neutral colors like beige, gray, white",
    [ColorScheme.RAINBOW]: "rainbow colors with all spectrum hues"
  };
  return descriptions[colorScheme];
};

const getFontFamilyDescription = (fontFamily: FontFamily): string => {
  const descriptions: Record<FontFamily, string> = {
    [FontFamily.SERIF]: "elegant serif font style",
    [FontFamily.SANS_SERIF]: "modern sans-serif font style",
    [FontFamily.SCRIPT]: "flowing script font style",
    [FontFamily.HANDWRITING]: "casual handwriting font style",
    [FontFamily.MODERN]: "contemporary modern font style",
    [FontFamily.CLASSIC]: "timeless classic font style"
  };
  return descriptions[fontFamily];
};

const getLanguagePrompt = (language: Language): string => {
  const languagePrompts: Record<Language, string> = {
    [Language.EN]: "Write in English",
    [Language.ZH]: "用中文写",
    [Language.ES]: "Escribe en español",
    [Language.FR]: "Écrivez en français",
    [Language.DE]: "Schreiben Sie auf Deutsch",
    [Language.JA]: "日本語で書いてください",
    [Language.KO]: "한국어로 쓰세요"
  };
  return languagePrompts[language];
};

export const generateCardImage = async (data: CardFormData): Promise<string> => {
  if (USE_MOCK_DATA) {
    console.log("Using mock image data for demonstration");
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (data.customImage) {
      return data.customImage;
    }
    
    return getRandomMockImage();
  }

  if (!apiKey) {
    throw new Error("API key is not set. Please configure VITE_DOUBAO_API_KEY in .env.local");
  }

  const occasionText = data.occasion === Occasion.CUSTOM ? data.customOccasion : data.occasion;
  const colorDesc = getColorSchemeDescription(data.colorScheme);
  const size = getCardSizeDimensions(data.cardSize);
  
  let prompt = `Create a high-quality, artistic greeting card illustration for ${occasionText}. Style: ${data.style}. Mood: ${data.tone}. Recipient: ${data.recipient}. Color scheme: ${colorDesc}. ${data.additionalDetails || ''} Requirements: visually stunning, no text, centered composition.`;
  
  if (data.customImage) {
    prompt += ` Use the provided custom background image as reference.`;
  }
  
  prompt = prompt.replace(/\n/g, ' ');

  return retryOperation(async () => {
    try {
      const response = await fetch(`${BASE_URL}/images/generations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "doubao-seedream-4-0-250828",
          prompt: prompt,
          n: 1,
          size: size,
          response_format: "url"
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`API error: ${response.status} ${errorData.error?.message || ''}`);
      }

      const responseData = await response.json();
      if (responseData.data && responseData.data[0] && responseData.data[0].url) {
        return responseData.data[0].url;
      }

      throw new Error("No image data received.");
    } catch (error) {
      console.error("Image generation error:", error);
      console.log("Falling back to mock image data");
      return getRandomMockImage();
    }
  });
};

export const generateCardMessage = async (data: CardFormData): Promise<string> => {
  if (USE_MOCK_DATA) {
    console.log("Using mock message data for demonstration");
    await new Promise(resolve => setTimeout(resolve, 500));
    return getRandomMockMessage(data.language);
  }

  if (!apiKey) {
    throw new Error("API key is not set. Please configure VITE_DOUBAO_API_KEY in .env.local");
  }

  const occasionText = data.occasion === Occasion.CUSTOM ? data.customOccasion : data.occasion;
  const languageInstruction = getLanguagePrompt(data.language);
  const fontDesc = getFontFamilyDescription(data.fontFamily);
  
  let prompt = `${languageInstruction}. Write a short (max 30 words) greeting card message for ${occasionText} to ${data.recipient}. Tone: ${data.tone}. Font style suggestion: ${fontDesc}. ${data.additionalDetails || ''} No header/footer.`;
  
  if (data.signature) {
    prompt += ` End with signature: ${data.signature}.`;
  }

  try {
    return await retryOperation(async () => {
      try {
        const response = await fetch(`${BASE_URL}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: "doubao-pro-32k",
            messages: [
              {
                role: "user",
                content: prompt
              }
            ],
            max_tokens: 100,
            temperature: 0.7
          })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(`API error: ${response.status} ${errorData.error?.message || ''}`);
        }

        const responseData = await response.json();
        return responseData.choices[0].message.content.trim() || "Wishing you a wonderful day!";
      } catch (error) {
        console.error("Text generation error:", error);
        console.log("Falling back to mock message data");
        return getRandomMockMessage(data.language);
      }
    });
  } catch (error) {
    console.error("Error generating text:", error);
    return getRandomMockMessage(data.language);
  }
};
