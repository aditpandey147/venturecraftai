const { wrap, str, json } = require("../services/generationUtils");

exports.generate = wrap(async (req) => {
  const prompt = str(req.body?.prompt, "prompt", 1000);
  const system = `Generate six distinct business niche ideas and starter kit opportunities based on the user's input. Avoid unverified profitability claims and invented statistics. Return JSON in this exact structure:
{"ideas":[{"title":"Business niche name","description":"Concise business and kit opportunity"}]}
Return six objects, each with a non-empty title and description.`;
  const out = await json(
    system,
    prompt,
    (value) =>
      Array.isArray(value?.ideas) &&
      value.ideas.length === 6 &&
      value.ideas.every(
        (item) =>
          typeof item?.title === "string" &&
          item.title.trim() &&
          typeof item.description === "string" &&
          item.description.trim(),
      ),
  );
  return {
    ideas: out.ideas.map(({ title, description }) => ({
      title: title.trim(),
      description: description.trim(),
    })),
  };
}, true);
