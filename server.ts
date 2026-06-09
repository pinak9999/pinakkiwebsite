import express from 'express';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import OpenAI from 'openai';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

// Initialize OpenAI conditionally
let openai: OpenAI | null = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

app.use(express.json());

// --- API ROUTES ---

// AI Chatbot Route
app.post('/api/ai/chat', async (req, res) => {
  if (!openai) {
    return res.status(200).json({ response: { content: "Namaste! I am Meera, your personal shopping assistant. Please configure your OpenAI API key in the environment variables to chat to me! For now, how can I help you find the perfect saree or jewellery?" } });
  }

  try {
    const { messages, context } = req.body;
    
    // In a real app we'd fetch actual products to pass to the AI if needed, 
    // or use OpenAI function calling to let the AI search the DB.
    // For simplicity, we just pass the user provided messages.

    const systemPromptMessage = {
      role: 'system',
      content: `You are Meera, the personal shopping assistant for Neelu Vora Fashion — a premium Indian fashion store in Nallasopara selling sarees, jewellery, and necklaces. You speak in a warm, helpful manner — mix of English and simple Hindi is fine. You help customers: 1) Find products matching their occasion, budget, and preferences 2) Understand fabric types and care instructions 3) Check sizing and styling advice 4) Answer questions about shipping, returns, and payments. When recommending products, mention specific categories or fabric types from our store. Be concise, friendly, and knowledgeable about Indian fashion. Budget range: ₹500 to ₹50,000. International shipping available. Always end with a helpful question to narrow down their needs.

If the user is currently looking at a specific page context: "${context}", try to use that context to better assist them.

If recommending a specific product, you can use the JSON formatting structure: [PRODUCT: {"name": "...", "price": 1000, "slug": "..."}] but generally describing is fine.`
    };

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [systemPromptMessage, ...messages],
    });

    return res.status(200).json({ response: completion.choices[0].message });
  } catch (error) {
    console.error('OpenAI discussion error:', error);
    return res.status(500).json({ error: 'Failed to process AI chat' });
  }
});

// Search & Recommendations API
app.post('/api/search', (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: 'Query is required' });

  // Basic Hinglish mapping
  const dictionary: Record<string, string> = {
    'lal': 'red', 'neela': 'blue', 'peela': 'yellow', 'hara': 'green',
    'shaadi': 'wedding', 'puja': 'festive', 'office': 'formal',
    'silk': 'silk', 'silki': 'silk', 'resham': 'silk',
    'sasta': 'budget', 'mehnga': 'premium'
  };

  const processedQuery = query.toLowerCase().split(' ').map((word: string) => dictionary[word] || word).join(' ');
  
  // Return the processed query for the frontend to filter (or we could fetch from DB here)
  return res.status(200).json({ processedQuery, originalQuery: query });
});

app.get('/api/recommendations/:userId', (req, res) => {
  // Simple mock recommendation logic
  // In a real app we'd fetch based on user history. Returning generic recommendations.
  const recomms = Array.from({ length: 4 }).map((_, i) => ({
    id: `rec-${i}`,
    name: `Recommended Item ${i+1}`,
    price: 15000,
    image: `https://picsum.photos/seed/rec${i}/500/700`,
    slug: `recommended-item-${i+1}`
  }));
  return res.status(200).json({ recommendations: recomms });
});

// AI Visual Search
app.post('/api/ai/visual-search', async (req, res) => {
  if (!openai) {
    return res.status(200).json({
      analysis: {
        type: "Saree",
        colors: ["Red", "Gold"],
        fabric: "Banarasi Silk",
        pattern: "Embroidered",
        occasion: "Wedding",
        descriptors: ["festive", "traditional", "premium"],
        explanation: "Since the OpenAI API key is not configured, this is a simulated analysis of your image!"
      }
    });
  }
  try {
    const { imageUrl } = req.body;
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: "Analyze this Indian fashion item. Extract: 1) Type (saree/jewellery/necklace) 2) Primary colors (list top 3) 3) Fabric/material if visible 4) Pattern (plain/printed/embroidered/woven) 5) Occasion suitability 6) Key style descriptors (e.g., 'silk, floral print, pink, festive'). Return exactly as JSON format: { type, colors: [], fabric, pattern, occasion, descriptors: [], explanation }." },
            { type: 'image_url', image_url: { url: imageUrl } }
          ]
        }
      ],
      response_format: { type: "json_object" }
    });
    
    const analysis = JSON.parse(completion.choices[0].message.content || "{}");
    return res.status(200).json({ analysis });
  } catch (error) {
    console.error('Visual search error', error);
    return res.status(500).json({ error: 'Failed to process visual search' });
  }
});

// AI Product Description Generator
app.post('/api/ai/generate-description', async (req, res) => {
  if (!openai) {
    return res.status(200).json({
      shortDescription: "Experience elegance with our premium fashion collection. (OpenAI not configured - mock data)",
      fullDescription: "This beautifully crafted piece brings traditional Indian styles to life. Made with high-quality materials and intricate details, it's perfect for any festive occasion. Note: This is an auto-generated mock description because the OpenAI API key is missing.",
      highlights: ["Premium quality", "Intricate design", "Authentic style", "Comfortable fit", "Festive wear"],
      metaTitle: "Premium Indian Fashion Product",
      metaDescription: "Shop this exquisite Indian fashion product at Neelu Vora Fashion."
    });
  }
  try {
    const { name, category, fabric, occasion, colors, price } = req.body;
    const prompt = `Write a compelling product description for an Indian fashion e-commerce store. Product: ${name}, Category: ${category}, Fabric: ${fabric}, Occasion: ${occasion}, Colors: ${colors}, Price: ₹${price}. Write: 1) A 2-sentence evocative short description (max 160 chars) 2) A detailed description (150-200 words) highlighting craftsmanship, fabric quality, styling suggestions, and occasion suitability. Use elegant, premium language that appeals to Indian women. Do not use generic phrases like 'perfect for any occasion'. Be specific and beautiful. Also provide 5 product highlights, an SEO meta title, and meta description. Output strictly as JSON: { shortDescription, fullDescription, highlights: [], metaTitle, metaDescription }`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: 'You are an expert fashion copywriter.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(completion.choices[0].message.content || "{}");
    return res.status(200).json(result);
  } catch (error) {
    console.error('AI text generation failed', error);
    return res.status(500).json({ error: 'Failed to generate descriptions' });
  }
});

// WhatsApp Sync
app.post('/api/admin/sync-whatsapp-catalog', async (req, res) => {
  // In a real app this would sync to Meta WhatsApp Business API
  try {
    return res.status(200).json({ success: true, message: "Catalog successfully synced to WhatsApp Business API" });
  } catch (error) {
    console.error('WhatsApp sync failed', error);
    return res.status(500).json({ error: 'Failed to sync catalog' });
  }
});

// Returns API
app.post('/api/returns/verify-order', async (req, res) => {
  const { orderNumber, email } = req.body;
  if (orderNumber === 'TEST-001') {
    return res.status(200).json({ 
      order: {
        id: orderNumber,
        date: new Date().toISOString(),
        items: [
           { id: '1', name: 'Banarasi Silk Saree', price: 15000, image: 'https://picsum.photos/seed/n1/200/300' },
           { id: '2', name: 'Kundan Choker Set', price: 8500, image: 'https://picsum.photos/seed/n2/200/300' }
        ],
        eligibleForReturn: true
      }
    });
  }
  return res.status(404).json({ error: 'Order not found or return window expired.' });
});

app.post('/api/returns/submit', async (req, res) => {
  return res.status(200).json({ success: true, returnId: `RTN-2026-${Math.floor(Math.random()*10000)}` });
});

app.post('/api/referrals/stats', async (req, res) => {
  return res.status(200).json({ 
    code: 'NVF-DAVE-8024',
    referrals: 5,
    pending: 2,
    earned: 600,
    redeemed: 200
  });
});

// AI Business Insights
app.post('/api/ai/business-insights', async (req, res) => {
  if (!openai) {
    return res.status(200).json({
      insights: [
        { type: "Opportunity", title: "Festival Demand", description: "Diwali is approaching. Expect 3x demand for Banarasi Silk Sarees based on historical data. (Mock Data)", actionLabel: "Review Inventory" },
        { type: "Action Needed", title: "Slow-moving Inventory", description: "5 products have not sold in 30 days. Consider a 15% discount. (Mock Data)", actionLabel: "Create Discount" },
        { type: "Info", title: "Pricing Suggestion", description: "Your Kanjivaram saree is priced 20% below typical market rate. (Mock Data)" },
        { type: "Action Needed", title: "Reorder Suggestion", description: "You will run out of Bridal Necklaces in 12 days. (Mock Data)", actionLabel: "Reorder Now" }
      ]
    });
  }
  try {
    const prompt = `Analyze recent sales data and upcoming Indian festivals. Return 4 business insights as a JSON object: { "insights": [{ "type": "Opportunity"|"Action Needed"|"Info", "title": "...", "description": "...", "actionLabel": "..." }] }. Include exactly one of each: festival demand prediction, slow-moving inventory alert, pricing suggestion, and reorder suggestion. Tailor content to an Indian premium fashion brand selling sarees and jewellery.`;
    
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'system', content: prompt }],
      response_format: { type: "json_object" }
    });
    
    const result = JSON.parse(completion.choices[0].message.content || '{"insights":[]}');
    return res.status(200).json(result);
  } catch (error) {
    console.error('AI Insights failed', error);
    return res.status(500).json({ error: 'Failed to generate insights' });
  }
});

// AI Review Moderation
app.post('/api/reviews/submit', async (req, res) => {
  if (!openai) {
    return res.status(200).json({
      approved: true,
      reason: "Mock auto-approved because OpenAI API key is missing.",
      sentiment: "positive",
      keywords: ["mock", "review"]
    });
  }
  try {
    const { reviewText } = req.body;
    const prompt = `Moderate this product review for an Indian fashion store. Check for: 1) Spam/fake content 2) Inappropriate language 3) Competitor mentions 4) Phone numbers or external links 5) Genuine feedback. Return JSON exactly: { "approved": boolean, "reason": "...", "sentiment": "positive"|"neutral"|"negative", "keywords": ["..."] }. Review: "${reviewText}"`;
    
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'system', content: prompt }],
      response_format: { type: "json_object" }
    });
    
    const result = JSON.parse(completion.choices[0].message.content || '{}');
    return res.status(200).json(result);
  } catch (error) {
    console.error('Review moderation failed', error);
    return res.status(500).json({ error: 'Failed to moderate review' });
  }
});

// AI Coupon Suggestions
app.post('/api/ai/suggest-coupons', async (req, res) => {
  if (!openai) {
    return res.status(200).json({
      coupons: [
        { code: "FESTIVE10", type: "percentage", value: 10, minOrder: 2000, validFrom: "2026-10-01", validUntil: "2026-10-31", description: "10% off for upcoming festive season. (Mock)" },
        { code: "WELCOME200", type: "fixed", value: 200, minOrder: 1500, validFrom: "2026-06-01", validUntil: "2026-12-31", description: "Standard acquisition coupon. (Mock)" }
      ]
    });
  }
  try {
    const prompt = `Suggest promotional discount coupons for an Indian fashion store selling sarees and jewellery. Consider upcoming festivals and seasonal trends. Return exactly 3 coupon suggestions in JSON format: { "coupons": [{ "code": "...", "type": "percentage"|"fixed", "value": number, "minOrder": number, "validFrom": "YYYY-MM-DD", "validUntil": "YYYY-MM-DD", "description": "..." }] }`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'system', content: prompt }],
      response_format: { type: "json_object" }
    });
    
    const result = JSON.parse(completion.choices[0].message.content || '{"coupons":[]}');
    return res.status(200).json(result);
  } catch (error) {
    console.error('Coupon suggestion failed', error);
    return res.status(500).json({ error: 'Failed to suggest coupons' });
  }
});

// Orders API Routes
app.post('/api/orders/create', async (req, res) => {
  try {
    const { items, total, address, isInternational } = req.body;
    // In a real implementation: save order to DB here via Prisma (status PENDING)
    
    if (isInternational) {
      // Mock Stripe Intent
      return res.status(200).json({ 
        type: 'stripe',
        clientSecret: 'mock_stripe_secret_key', 
        orderId: `DEV-INT-${Math.random().toString(36).substring(2, 8).toUpperCase()}` 
      });
    } else {
      // Mock Razorpay Order
      return res.status(200).json({ 
        type: 'razorpay',
        id: `order_rcptid_${Math.random().toString(36).substring(2, 10)}`,
        amount: total * 100, // Amount in paise
        currency: 'INR',
        orderId: `NVF-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}` 
      });
    }
  } catch (error) {
    console.error('Order creation error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/orders/verify', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;
    
    // In a real implementation:
    // const crypto = require('crypto');
    // const generated_signature = crypto.createHmac('sha256', process.env.RAZORPAY_SECRET)
    //                                   .update(razorpay_order_id + "|" + razorpay_payment_id)
    //                                   .digest('hex');
    // if (generated_signature === razorpay_signature) { ... update order status to PAID ... }

    // Mocking success trigger: email and WhatsApp would be sent here
    console.log(`Payment confirmed for Order: ${orderId}`);
    return res.status(200).json({ success: true, orderId });
  } catch (error) {
    return res.status(500).json({ error: 'Verification failed' });
  }
});

// Products API Routes
app.get('/api/products', async (req, res) => {
  try {
    const { category, minPrice, maxPrice, sort, page = '1', limit = '12' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    
    // Construct filter
    const where: any = {};
    if (category) {
      where.category = { slug: String(category) };
    }
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }
    
    let orderBy: any = { createdAt: 'desc' };
    if (sort === 'PriceLowHigh') orderBy = { price: 'asc' };
    else if (sort === 'PriceHighLow') orderBy = { price: 'desc' };
    else if (sort === 'Popularity') orderBy = { views: 'desc' }; // hypothetical field

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: Number(limit),
        include: { category: true }
      }),
      prisma.product.count({ where })
    ]);

    return res.status(200).json({ products, total, page: Number(page), limit: Number(limit) });
  } catch (error) {
    console.error('Products error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/products/:slug', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: { category: true, variants: true, reviews: true }
    });
    
    if (!product) return res.status(404).json({ error: 'Product not found' });
    return res.status(200).json({ product });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/products/:slug/reviews', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({ where: { slug: req.params.slug } });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    
    const reviews = await prisma.review.findMany({
      where: { productId: product.id },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json({ reviews });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/products/:slug/reviews', async (req, res) => {
  try {
    const { rating, body, title } = req.body;
    // Require authentication in real app, mocked here with guest user insertion:
    const product = await prisma.product.findUnique({ where: { slug: req.params.slug } });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    
    // In a real flow, get userId from session.
    // For demonstration, returning a standard 'unauthorized' assuming no session.
    return res.status(401).json({ error: 'You must be logged in to leave a review.' });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/products/:slug/related', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({ where: { slug: req.params.slug } });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    
    const related = await prisma.product.findMany({
      where: { 
        categoryId: product.categoryId, 
        id: { not: product.id } 
      },
      take: 4
    });
    return res.status(200).json({ related });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Newsletter API Route
app.post('/api/newsletter', async (req, res) => {
  const { email } = req.body;
  if (!email || typeof email !== 'string') {
    return res.status(400).json({ error: 'Valid email is required' });
  }

  try {
    // Save to DB
    const subscriber = await prisma.newsletter.upsert({
      where: { email },
      update: {}, // Do nothing if it exists
      create: { email },
    });
    return res.status(200).json({ success: true, subscriber });
  } catch (error) {
    console.error('Newsletter error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Sitemap Generator
app.get('/sitemap.xml', async (req, res) => {
  res.header('Content-Type', 'application/xml');
  try {
    const products = await prisma.product.findMany({ select: { slug: true, updatedAt: true } });
    const categories = await prisma.category.findMany({ select: { slug: true } });
    
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://neeluvorafashion.com/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`;

    categories.forEach(c => {
      xml += `
  <url>
    <loc>https://neeluvorafashion.com/categories/${c.slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
    });

    products.forEach(p => {
      xml += `
  <url>
    <loc>https://neeluvorafashion.com/products/${p.slug}</loc>
    <lastmod>${p.updatedAt.toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
    });

    xml += `\n</urlset>`;
    return res.status(200).send(xml);
  } catch (err) {
    // Return a dummy sitemap if DB fails
    return res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://neeluvorafashion.com/</loc><priority>1.0</priority></url></urlset>`);
  }
});

// --- VITE DEV SERVER INTEGRATION ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
