const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const Stripe = require('stripe');

// Stripe initialized dynamically per-request (SAJU pattern - proven to work on Vercel)
const app = express();

app.use(express.json({
  limit: '50mb',
  verify: (req, res, buf) => {
    if (req.originalUrl.startsWith('/api/webhook')) {
      req.rawBody = buf.toString();
    }
  }
}));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors());

// Initialize Supabase
const supabaseUrl = process.env.SUPABASE_URL || 'https://yjubnrongyvkstpttzzc.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env.local!");
}
const supabase = createClient(supabaseUrl, supabaseKey);

// -----------------------------------------
// TIMELINE API
// -----------------------------------------

// GET /api/timeline
app.get('/api/timeline', async (req, res) => {
  const profileId = req.query.profileId || 'default';
  const userId = req.query.userId;
  let query = supabase
    .from('dog_timelines')
    .select('*')
    .eq('profile_id', profileId)
    .order('created_at', { ascending: true });
  if (userId) query = query.eq('user_id', userId);
  const { data, error } = await query;
  if (error) return res.status(500).json({ error: 'Failed to fetch timelines' });
  res.json(data || []);
});

// POST /api/timeline
app.post('/api/timeline', async (req, res) => {
  const { profileId = 'default', type, time, description, userId } = req.body;
  if (!type || !time || !description) return res.status(400).json({ error: 'Missing fields' });
  const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
  const { data, error } = await supabase
    .from('dog_timelines')
    .insert([{ id, profile_id: profileId, user_id: userId || null, type, time, description }])
    .select();
  if (error) return res.status(500).json({ error: 'Failed to create timeline' });
  res.status(201).json(data[0]);
});

// PUT /api/timeline/:id
app.put('/api/timeline/:id', async (req, res) => {
  const { id } = req.params;
  const { type, time, description } = req.body;
  
  const { data, error } = await supabase
    .from('dog_timelines')
    .update({ type, time, description })
    .eq('id', id)
    .select();
    
  if (error || !data || data.length === 0) {
    console.error('Update timeline error:', error);
    return res.status(500).json({ error: 'Failed to update timeline' });
  }
  res.json(data[0]);
});

// DELETE /api/timeline (Bulk Delete)
app.delete('/api/timeline', async (req, res) => {
  const { ids, profileId = 'default' } = req.body;
  if (!ids || !Array.isArray(ids)) return res.status(400).json({ error: 'ids array required' });
  
  const { error } = await supabase
    .from('dog_timelines')
    .delete()
    .eq('profile_id', profileId)
    .in('id', ids);
    
  if (error) {
    console.error('Bulk delete timeline error:', error);
    return res.status(500).json({ error: 'Failed to delete timelines' });
  }
  res.status(204).send();
});

// DELETE /api/timeline/:id
app.delete('/api/timeline/:id', async (req, res) => {
  const { id } = req.params;
  const profileId = req.query.profileId || 'default';
  
  const { error } = await supabase
    .from('dog_timelines')
    .delete()
    .eq('id', id)
    .eq('profile_id', profileId);
    
  if (error) {
    console.error('Delete timeline error:', error);
    return res.status(500).json({ error: 'Failed to delete' });
  }
  res.status(204).send();
});

// -----------------------------------------
// PROFILE API
// -----------------------------------------

// GET /api/profile
app.get('/api/profile', async (req, res) => {
  const profileId = req.query.profileId || 'default';
  const userId = req.query.userId;
  let query = supabase.from('dog_profiles').select('*').eq('id', profileId);
  if (userId) query = query.eq('user_id', userId);
  const { data, error } = await query.single();
  if (error || !data) return res.json({ name: '', birthDate: '', breed: '', photo: '', weight: '', vaccines: '', nextVet: '' });
  
  // Map PostgreSQL lowercase back to JS camelCase
  res.json({
    ...data,
    birthDate: data.birthdate || '',
    nextVet: data.nextvet || ''
  });
});

// POST /api/profile
app.post('/api/profile', async (req, res) => {
  const profileId = req.query.profileId || 'default';
  const userId = req.query.userId;
  const { name, breed, birthDate, photo, weight, vaccines, nextVet } = req.body;

  const dbPayload = { 
    id: profileId, 
    name, 
    breed, 
    photo, 
    weight, 
    vaccines,
    birthdate: birthDate, // Map to DB lowercase
    nextvet: nextVet      // Map to DB lowercase
  };

  // Try with user_id first; fall back to null if FK constraint fails
  let result = await supabase
    .from('dog_profiles')
    .upsert([{ ...dbPayload, user_id: userId || null }])
    .select();

  if (result.error) {
    // Likely FK violation - retry without user_id linkage
    result = await supabase
      .from('dog_profiles')
      .upsert([{ ...dbPayload, user_id: null }])
      .select();
  }

  if (result.error) {
    console.error('Profile save error:', result.error);
    return res.status(500).json({ error: result.error.message });
  }
  res.json(result.data[0]);
});

// GET /api/profiles
app.get('/api/profiles', async (req, res) => {
  const userId = req.query.userId;
  let query = supabase.from('dog_profiles').select('id, name');
  if (userId) query = query.eq('user_id', userId);
  const { data, error } = await query;
  let profiles = (!error && data) ? data : [];
  if (!profiles.some(p => p.id === 'default')) profiles.push({ id: 'default', name: 'My Pet' });
  res.json(profiles);
});

// DELETE /api/profile
app.delete('/api/profile', async (req, res) => {
  const profileId = req.query.profileId;
  if (!profileId) return res.status(400).json({ error: 'profileId required' });
  
  if (profileId === 'default') {
    // Soft clear for the default profile
    await supabase.from('dog_timelines').delete().eq('profile_id', 'default');
    await supabase.from('dog_profiles').delete().eq('id', 'default');
  } else {
    // Hard delete - Cascade foreign keys should handle the timelines
    await supabase.from('dog_profiles').delete().eq('id', profileId);
  }
  
  res.status(204).send();
});

// -----------------------------------------
// SERVERLESS ROOT MOUNTING
// -----------------------------------------

// -----------------------------------------
// PREMIUM (STRIPE) API
// -----------------------------------------

// GET /api/premium-status
app.get('/api/premium-status', async (req, res) => {
  const userId = req.query.userId;
  if (!userId) return res.json({ isPremium: false });
  const { data, error } = await supabase.from('user_premium').select('is_premium').eq('user_id', userId).single();
  if (error || !data) return res.json({ isPremium: false });
  res.json({ isPremium: data.is_premium });
});

// POST /api/create-checkout-session
app.post('/api/create-checkout-session', async (req, res) => {
  const { userId, returnUrl } = req.body;
  if (!userId) return res.status(400).json({ error: 'User ID is required' });

  try {
    // SAJU pattern: load key and import Stripe dynamically per-request
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    if (!stripeKey) throw new Error('STRIPE_SECRET_KEY is missing');

    const StripeModule = await import('stripe');
    const StripeClass = StripeModule.default || StripeModule;
    const stripe = new StripeClass(stripeKey);

    const baseUrl = returnUrl || req.headers.origin || `https://${req.headers.host}`;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'PETORY Family Pack',
            description: 'Unlock unlimited dog profiles & premium therapy music forever.',
          },
          unit_amount: 499,
        },
        quantity: 1,
      }],
      mode: 'payment',
      client_reference_id: userId,
      success_url: `${baseUrl}/?premium=success`,
      cancel_url: `${baseUrl}/?premium=cancelled`,
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error('Stripe Error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/debug-env (temporary - safe check only)
app.get('/api/debug-env', (req, res) => {
  const key = process.env.STRIPE_SECRET_KEY || 'MISSING';
  res.json({
    stripeKeyPrefix: key.substring(0, 12),
    stripeKeyLength: key.length,
    hasSupabaseUrl: !!process.env.SUPABASE_URL,
    hasServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    nodeEnv: process.env.NODE_ENV
  });
});

// POST /api/webhook
app.post('/api/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  
  if (process.env.STRIPE_WEBHOOK_SECRET) {
    try {
      event = stripe.webhooks.constructEvent(req.rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }
  } else {
    // Local dev bypass for missing webhook secret
    try {
      event = JSON.parse(req.rawBody);
    } catch(err) {
      return res.status(400).send('Webhook parsing failed');
    }
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const userId = session.client_reference_id;
    if (userId) {
      const { error } = await supabase.from('user_premium')
        .upsert({ user_id: userId, is_premium: true, created_at: new Date().toISOString() });
      if (error) console.error("Error upgrading user to premium:", error);
    }
  }
  res.json({ received: true });
});


// Local Development Support
if (process.env.NODE_ENV !== 'production') {
  // Serve static files from the public folder locally (Vercel handles this in production)
  app.use(express.static(path.join(__dirname, '..', 'public')));
  
  // Catch-all route to serve the SPA locally
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
  });

  const port = process.env.PORT || 3001;
  app.listen(port, () => {
    console.log(`Backend server running locally on http://localhost:${port}`);
  });
}

module.exports = app;
