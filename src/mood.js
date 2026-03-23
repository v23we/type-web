export function normalizeMood(rawMood, intensity) {
    if (!rawMood || typeof rawMood !== 'string') return null;
    const mood = rawMood.toLowerCase();

    const oppKeywords = [
        'depressed',
        'gloomy',
        'tense',
        'overwhelming',
        'heavy',
        'dark',
        'oppressive',
    ];
    const touKeywords = [
        'warm',
        'moved',
        'nostalgic',
        'tearful',
        'gentle',
        'touched',
    ];
    const negKeywords = [
        'lonely',
        'cold',
        'empty',
        'anxious',
        'lost',
        'melancholic',
        'sad',
        'negative',
    ];
    const posKeywords = [
        'hopeful',
        'peaceful',
        'calm',
        'energetic',
        'clear',
        'light',
        'cozy',
        'positive',
    ];

    if (oppKeywords.some((k) => mood.includes(k))) return 'oppressive';
    if (touKeywords.some((k) => mood.includes(k))) return 'touched';
    if (negKeywords.some((k) => mood.includes(k))) return 'negative';
    if (posKeywords.some((k) => mood.includes(k))) return 'positive';

    // 未匹配到预设情绪，不触发微调
    return null;
}
