const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cookieParser = require('cookie-parser');
const { PrismaClient } = require('@prisma/client');
const nodemailer = require('nodemailer');
const cheerio = require('cheerio');
const { addMonths, addYears, setDate, setMonth, startOfMonth, addQuarters, startOfQuarter, subDays, isBefore } = require('date-fns');
require('dotenv').config();

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Email transport (optional; logs when not configured)
let mailTransport = null;
function getTransport() {
  if (mailTransport) return mailTransport;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST) return null;
  mailTransport = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT ? parseInt(SMTP_PORT) : 587,
    secure: false,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  });
  return mailTransport;
}

app.use(cors({ credentials: true, origin: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static('public'));

// Authentication middleware
const authenticateToken = async (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// Optional authentication middleware (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId }
      });
      req.user = user;
    } catch (error) {
      // Continue without user
    }
  }

  next();
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        name: name || email.split('@')[0],
        password: hashedPassword
      }
    });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user || !user.password) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to login' });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      email: req.user.email,
      name: req.user.name
    }
  });
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

// Get all categories with subcategories
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      include: {
        subcategories: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' }
        }
      },
      orderBy: { sortOrder: 'asc' }
    });
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Get single category with subcategories
app.get('/api/categories/:id', async (req, res) => {
  try {
    const category = await prisma.category.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        subcategories: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' }
        }
      }
    });

    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    res.json(category);
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({ error: 'Failed to fetch category' });
  }
});

// Get all credit cards
app.get('/api/cards', async (req, res) => {
  try {
    const cards = await prisma.creditCard.findMany({
      where: { isActive: true },
      include: {
        cardBenefits: {
          include: {
            subcategory: {
              include: {
                category: true
              }
            }
          }
        }
      },
      orderBy: { name: 'asc' }
    });
    res.json(cards);
  } catch (error) {
    console.error('Error fetching cards:', error);
    res.status(500).json({ error: 'Failed to fetch cards' });
  }
});

// -------- Reminder helpers --------
function computeAnnualFeeReminderDate(userCard) {
  const base = userCard.annualFeeDate || addYears(new Date(userCard.cardOpenDate), 1);
  return subDays(base, 30);
}

function nextMonthlyDue(resetDay) {
  const now = new Date();
  const day = Math.min(Math.max(resetDay || 1, 1), 28);
  let candidate = setDate(startOfMonth(now), day);
  if (isBefore(candidate, now)) {
    candidate = setDate(startOfMonth(addMonths(now, 1)), day);
  }
  return candidate;
}

function nextAnnualDue(resetMonth) {
  const now = new Date();
  const monthIndex = typeof resetMonth === 'number' ? resetMonth - 1 : 0; // 0-based
  let candidate = setMonth(new Date(now.getFullYear(), 0, 1), monthIndex);
  if (isBefore(candidate, now)) {
    candidate = setMonth(new Date(now.getFullYear() + 1, 0, 1), monthIndex);
  }
  return candidate;
}

function nextQuarterDue() {
  const now = new Date();
  const start = startOfQuarter(now);
  if (isBefore(start, now)) {
    return startOfQuarter(addQuarters(start, 1));
  }
  return start;
}

async function upsertUserCardSettings(userCardId) {
  let settings = await prisma.userCardSetting.findUnique({ where: { userCardId } });
  if (!settings) {
    settings = await prisma.userCardSetting.create({ data: { userCardId, emailOptIn: true, reminderOn: true } });
  }
  return settings;
}

async function createReminderEvent(evt) {
  return prisma.reminderEvent.create({ data: { ...evt, meta: evt.meta ? JSON.stringify(evt.meta) : null } });
}

async function generateRemindersForUserCard(userId, userCardId) {
  const userCard = await prisma.userCard.findUnique({
    where: { id: userCardId },
    include: {
      card: { include: { cardBenefits: true } }
    }
  });
  if (!userCard) return { created: 0 };
  await upsertUserCardSettings(userCardId);
  let created = 0;

  // Annual fee reminder
  if (userCard.card.annualFee && userCard.card.annualFee > 0) {
    const dueAt = computeAnnualFeeReminderDate(userCard);
    await createReminderEvent({ userId, userCardId, cardId: userCard.cardId, type: 'annual_fee', dueAt, meta: { amount: userCard.card.annualFee } });
    created++;
  }

  // Enrollment-required benefits (one-time)
  for (const b of userCard.card.cardBenefits) {
    if (b.enrollmentRequired) {
      await createReminderEvent({ userId, userCardId, cardId: userCard.cardId, benefitId: b.id, type: 'enrollment', dueAt: new Date(), meta: { subcategoryId: b.subcategoryId } });
      created++;
    }
  }

  // Recurring credits
  for (const b of userCard.card.cardBenefits) {
    const cadence = b.cadence || b.frequency;
    if (!cadence) continue;
    let dueAt = null;
    if (cadence === 'monthly') dueAt = nextMonthlyDue(b.resetDay || 1);
    else if (cadence === 'quarterly') dueAt = nextQuarterDue();
    else if (cadence === 'annual') dueAt = nextAnnualDue(b.resetMonth || 1);
    else if (cadence === 'one_time') continue;
    if (dueAt) {
      await createReminderEvent({ userId, userCardId, cardId: userCard.cardId, benefitId: b.id, type: 'credit', dueAt, meta: { cadence } });
      created++;
    }
  }

  return { created };
}

async function sendDueReminders(now = new Date()) {
  const due = await prisma.reminderEvent.findMany({
    where: {
      sent: false,
      dismissed: false,
      dueAt: { lte: now },
      OR: [
        { snoozedUntil: null },
        { snoozedUntil: { lte: now } }
      ]
    }
  });
  let sent = 0;
  for (const evt of due) {
    const user = await prisma.user.findUnique({ where: { id: evt.userId } });
    if (!user) continue;
    let sendEmail = true;
    if (evt.userCardId) {
      const settings = await prisma.userCardSetting.findUnique({ where: { userCardId: evt.userCardId } });
      if (!settings || !settings.reminderOn || !settings.emailOptIn) sendEmail = false;
      if (settings && settings.perBenefitToggles) {
        try {
          const toggles = JSON.parse(settings.perBenefitToggles || '{}');
          if (evt.benefitId && toggles[evt.benefitId] === false) sendEmail = false;
        } catch {}
      }
    }

    if (!sendEmail) continue;

    try {
      const transporter = getTransport();
      const from = process.env.EMAIL_FROM || 'no-reply@creditcardchecklist.com';
      const subject = evt.type === 'annual_fee' ? 'Annual fee reminder' : (evt.type === 'enrollment' ? 'Enroll to activate your benefit' : 'Benefit credit reminder');
      const body = `Hello,\n\nThis is a reminder (${evt.type}) due ${evt.dueAt.toISOString()}.\n\nVisit your wallet to view or snooze.\n\n— CreditCardChecklist`;
      if (transporter) {
        await transporter.sendMail({ from, to: user.email, subject, text: body });
      } else {
        console.log(`[Email mock] to=${user.email} subject=${subject}`);
      }
      await prisma.reminderEvent.update({ where: { id: evt.id }, data: { sent: true } });
      sent++;
    } catch (err) {
      console.error('Email send failed', err);
    }
  }
  return { sent };
}

// Get single credit card with benefits
app.get('/api/cards/:id', async (req, res) => {
  try {
    const card = await prisma.creditCard.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        cardBenefits: {
          include: {
            subcategory: {
              include: {
                category: true
              }
            }
          }
        }
      }
    });

    if (!card) {
      return res.status(404).json({ error: 'Card not found' });
    }

    res.json(card);
  } catch (error) {
    console.error('Error fetching card:', error);
    res.status(500).json({ error: 'Failed to fetch card' });
  }
});

// Get card benefits for a specific card
app.get('/api/cards/:cardId/benefits', async (req, res) => {
  try {
    const benefits = await prisma.cardBenefit.findMany({
      where: { cardId: parseInt(req.params.cardId) },
      include: {
        subcategory: {
          include: {
            category: true
          }
        }
      }
    });
    res.json(benefits);
  } catch (error) {
    console.error('Error fetching benefits:', error);
    res.status(500).json({ error: 'Failed to fetch benefits' });
  }
});

// Create a new card benefit
app.post('/api/cards/:cardId/benefits', async (req, res) => {
  try {
    const { subcategoryId, benefitDetails, valueAmount, frequency } = req.body;

    const benefit = await prisma.cardBenefit.create({
      data: {
        cardId: parseInt(req.params.cardId),
        subcategoryId: parseInt(subcategoryId),
        benefitDetails,
        valueAmount: valueAmount ? parseFloat(valueAmount) : null,
        frequency
      },
      include: {
        subcategory: {
          include: {
            category: true
          }
        }
      }
    });

    res.status(201).json(benefit);
  } catch (error) {
    console.error('Error creating benefit:', error);
    res.status(500).json({ error: 'Failed to create benefit' });
  }
});

// Update a card benefit
app.put('/api/benefits/:id', async (req, res) => {
  try {
    const { benefitDetails, valueAmount, frequency } = req.body;

    const benefit = await prisma.cardBenefit.update({
      where: { id: parseInt(req.params.id) },
      data: {
        benefitDetails,
        valueAmount: valueAmount ? parseFloat(valueAmount) : null,
        frequency
      },
      include: {
        subcategory: {
          include: {
            category: true
          }
        }
      }
    });

    res.json(benefit);
  } catch (error) {
    console.error('Error updating benefit:', error);
    res.status(500).json({ error: 'Failed to update benefit' });
  }
});

// Delete a card benefit
app.delete('/api/benefits/:id', async (req, res) => {
  try {
    await prisma.cardBenefit.delete({
      where: { id: parseInt(req.params.id) }
    });

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting benefit:', error);
    res.status(500).json({ error: 'Failed to delete benefit' });
  }
});

// Get user's cards with benefits
app.get('/api/users/:userId/cards', async (req, res) => {
  try {
    const userCards = await prisma.userCard.findMany({
      where: {
        userId: parseInt(req.params.userId),
        isActive: true
      },
      include: {
        card: {
          include: {
            cardBenefits: {
              include: {
                subcategory: {
                  include: {
                    category: true
                  }
                }
              }
            }
          }
        },
        userBenefits: {
          include: {
            subcategory: {
              include: {
                category: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(userCards);
  } catch (error) {
    console.error('Error fetching user cards:', error);
    res.status(500).json({ error: 'Failed to fetch user cards' });
  }
});

// Add a card to user's wallet
app.post('/api/users/:userId/cards', async (req, res) => {
  try {
    const { cardId, cardOpenDate, annualFeeDate, signupBonusDeadline, notes } = req.body;

    const userCard = await prisma.userCard.create({
      data: {
        userId: parseInt(req.params.userId),
        cardId: parseInt(cardId),
        cardOpenDate: cardOpenDate ? new Date(cardOpenDate) : new Date(),
        annualFeeDate: annualFeeDate ? new Date(annualFeeDate) : null,
        signupBonusDeadline: signupBonusDeadline ? new Date(signupBonusDeadline) : null,
        notes
      },
      include: {
        card: {
          include: {
            cardBenefits: {
              include: {
                subcategory: {
                  include: {
                    category: true
                  }
                }
              }
            }
          }
        }
      }
    });
    // Generate default reminders
    try {
      await generateRemindersForUserCard(userCard.userId, userCard.id);
    } catch (e) {
      console.error('Failed to generate reminders for new card', e);
    }

    res.status(201).json(userCard);
  } catch (error) {
    console.error('Error adding user card:', error);
    res.status(500).json({ error: 'Failed to add card' });
  }
});

// Delete user card from wallet
app.delete('/api/user-cards/:userCardId', async (req, res) => {
  try {
    const userCardId = parseInt(req.params.userCardId);

    // Check if the user owns this card
    const userCard = await prisma.userCard.findUnique({
      where: { id: userCardId },
      include: { user: true }
    });

    if (!userCard) {
      return res.status(404).json({ error: 'Card not found' });
    }

    // Skip user ownership check since we're not using authentication
    // if (userCard.userId !== req.user.id) {
    //   return res.status(403).json({ error: 'Unauthorized to delete this card' });
    // }

    // Delete all user benefits associated with this card
    await prisma.userBenefit.deleteMany({
      where: { userCardId: userCardId }
    });

    // Delete the user card
    await prisma.userCard.delete({
      where: { id: userCardId }
    });

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting user card:', error);
    res.status(500).json({ error: 'Failed to delete card from wallet' });
  }
});

// Update user card details
app.put('/api/user-cards/:userCardId', authenticateToken, async (req, res) => {
  try {
    const { annualFeeDate, signupBonusDeadline, signupBonusCompleted, notes, isActive } = req.body;

    const updated = await prisma.userCard.update({
      where: { id: parseInt(req.params.userCardId) },
      data: {
        annualFeeDate: annualFeeDate ? new Date(annualFeeDate) : undefined,
        signupBonusDeadline: signupBonusDeadline ? new Date(signupBonusDeadline) : undefined,
        signupBonusCompleted,
        notes,
        isActive
      },
      include: {
        card: true,
        userBenefits: true
      }
    });

    res.json(updated);
  } catch (error) {
    console.error('Error updating user card:', error);
    res.status(500).json({ error: 'Failed to update card' });
  }
});

// Track benefit usage
app.post('/api/user-cards/:userCardId/benefits', async (req, res) => {
  try {
    const { subcategoryId, isActivated, expirationDate, maxUsage, notes } = req.body;

    const userBenefit = await prisma.userBenefit.create({
      data: {
        userCardId: parseInt(req.params.userCardId),
        subcategoryId: parseInt(subcategoryId),
        isActivated,
        expirationDate: expirationDate ? new Date(expirationDate) : null,
        maxUsage,
        notes
      },
      include: {
        subcategory: {
          include: {
            category: true
          }
        }
      }
    });

    res.status(201).json(userBenefit);
  } catch (error) {
    console.error('Error creating user benefit:', error);
    res.status(500).json({ error: 'Failed to create benefit tracking' });
  }
});

// Get card benefits
app.get('/api/cards/:id/benefits', async (req, res) => {
  try {
    const benefits = await prisma.cardBenefit.findMany({
      where: { cardId: parseInt(req.params.id) },
      include: {
        subcategory: {
          include: {
            category: true
          }
        }
      }
    });
    res.json(benefits);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user card benefits
app.get('/api/user-cards/:id/benefits', async (req, res) => {
  try {
    const userBenefits = await prisma.userBenefit.findMany({
      where: { userCardId: parseInt(req.params.id) },
      include: {
        cardBenefit: {
          include: {
            subcategory: {
              include: {
                category: true
              }
            }
          }
        }
      }
    });
    res.json(userBenefits);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create user benefit
app.post('/api/user-benefits', async (req, res) => {
  try {
    const { userCardId, cardBenefitId, isUsed } = req.body;
    const userBenefit = await prisma.userBenefit.create({
      data: {
        userCardId,
        cardBenefitId,
        isUsed: isUsed || false,
        usageDate: isUsed ? new Date() : null
      }
    });
    res.json(userBenefit);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user benefit
app.put('/api/user-benefits/:id', async (req, res) => {
  try {
    const { isUsed } = req.body;
    const userBenefit = await prisma.userBenefit.update({
      where: { id: parseInt(req.params.id) },
      data: {
        isUsed,
        usageDate: isUsed ? new Date() : null
      }
    });
    res.json(userBenefit);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update benefit usage
app.put('/api/user-cards/:userCardId/benefits/:benefitId', async (req, res) => {
  try {
    const { isActivated, lastUsedDate, usageCount, valueUsed, notes } = req.body;

    const updated = await prisma.userBenefit.update({
      where: { id: parseInt(req.params.benefitId) },
      data: {
        isActivated,
        lastUsedDate: lastUsedDate ? new Date(lastUsedDate) : new Date(),
        usageCount: { increment: usageCount || 1 },
        valueUsed,
        notes
      },
      include: {
        subcategory: {
          include: {
            category: true
          }
        }
      }
    });

    res.json(updated);
  } catch (error) {
    console.error('Error updating benefit usage:', error);
    res.status(500).json({ error: 'Failed to update benefit' });
  }
});

// Get upcoming expirations for a user
app.get('/api/users/:userId/expirations', async (req, res) => {
  try {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const userCards = await prisma.userCard.findMany({
      where: {
        userId: parseInt(req.params.userId),
        isActive: true,
        OR: [
          { annualFeeDate: { lte: thirtyDaysFromNow } },
          {
            signupBonusDeadline: { lte: thirtyDaysFromNow },
            signupBonusCompleted: false
          }
        ]
      },
      include: {
        card: true,
        userBenefits: {
          where: {
            expirationDate: { lte: thirtyDaysFromNow }
          },
          include: {
            subcategory: true
          }
        }
      }
    });

    res.json(userCards);
  } catch (error) {
    console.error('Error fetching expirations:', error);
    res.status(500).json({ error: 'Failed to fetch expirations' });
  }
});

// -------- Reminder routes --------
// Generate reminders for a user or specific card
app.post('/api/users/:userId/reminders/generate', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const { userCardId } = req.body || {};
    if (userCardId) {
      const result = await generateRemindersForUserCard(userId, parseInt(userCardId));
      return res.json(result);
    }
    const userCards = await prisma.userCard.findMany({ where: { userId } });
    let total = 0;
    for (const uc of userCards) {
      const r = await generateRemindersForUserCard(userId, uc.id);
      total += r.created;
    }
    res.json({ created: total });
  } catch (error) {
    console.error('Error generating reminders:', error);
    res.status(500).json({ error: 'Failed to generate reminders' });
  }
});

// Get upcoming reminders for a user
app.get('/api/users/:userId/reminders', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const now = new Date();
    const items = await prisma.reminderEvent.findMany({
      where: { userId, dismissed: false },
      orderBy: { dueAt: 'asc' }
    });
    res.json(items.map(i => ({ ...i, meta: i.meta ? JSON.parse(i.meta) : null })));
  } catch (error) {
    console.error('Error fetching reminders:', error);
    res.status(500).json({ error: 'Failed to fetch reminders' });
  }
});

// Send due reminders (manual trigger)
app.post('/api/reminders/send-due', async (req, res) => {
  try {
    const result = await sendDueReminders(new Date());
    res.json(result);
  } catch (error) {
    console.error('Error sending reminders:', error);
    res.status(500).json({ error: 'Failed to send reminders' });
  }
});

// Update user card reminder settings
app.put('/api/user-card-settings/:userCardId', async (req, res) => {
  try {
    const userCardId = parseInt(req.params.userCardId);
    const { emailOptIn, reminderOn, perBenefitToggles } = req.body || {};
    await upsertUserCardSettings(userCardId);
    const updated = await prisma.userCardSetting.update({
      where: { userCardId },
      data: {
        emailOptIn: typeof emailOptIn === 'boolean' ? emailOptIn : undefined,
        reminderOn: typeof reminderOn === 'boolean' ? reminderOn : undefined,
        perBenefitToggles: perBenefitToggles ? JSON.stringify(perBenefitToggles) : undefined,
      }
    });
    res.json({ ...updated, perBenefitToggles: updated.perBenefitToggles ? JSON.parse(updated.perBenefitToggles) : null });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

// Snooze or dismiss a reminder
app.post('/api/reminders/:id/snooze', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { days } = req.body || {};
    const d = typeof days === 'number' && days > 0 ? days : 7;
    const snoozedUntil = new Date(Date.now() + d * 24 * 60 * 60 * 1000);
    const updated = await prisma.reminderEvent.update({ where: { id }, data: { snoozedUntil } });
    res.json(updated);
  } catch (error) {
    console.error('Error snoozing reminder:', error);
    res.status(500).json({ error: 'Failed to snooze reminder' });
  }
});

// Get user card settings
app.get('/api/user-card-settings/:userCardId', async (req, res) => {
  try {
    const userCardId = parseInt(req.params.userCardId);
    const settings = await upsertUserCardSettings(userCardId);
    res.json({ ...settings, perBenefitToggles: settings.perBenefitToggles ? JSON.parse(settings.perBenefitToggles) : null });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

app.post('/api/reminders/:id/dismiss', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const updated = await prisma.reminderEvent.update({ where: { id }, data: { dismissed: true } });
    res.json(updated);
  } catch (error) {
    console.error('Error dismissing reminder:', error);
    res.status(500).json({ error: 'Failed to dismiss reminder' });
  }
});

// Create a test user (for demo purposes)
app.post('/api/users', async (req, res) => {
  try {
    const { email, name } = req.body;

    const user = await prisma.user.create({
      data: { email, name }
    });

    res.status(201).json(user);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Card image proxy endpoint with fallback
app.get('/api/card-image/:cardId', async (req, res) => {
  try {
    const cardId = parseInt(req.params.cardId);
    const card = await prisma.creditCard.findUnique({
      where: { id: cardId }
    });

    if (!card) {
      return res.status(404).json({ error: 'Card not found' });
    }

    // Helper: validate image URL
    async function isValidImage(url) {
      try {
        const head = await fetch(url, { method: 'HEAD' });
        if (!head.ok) return false;
        const ct = head.headers.get('content-type') || '';
        if (!ct.startsWith('image/')) return false;
        const len = parseInt(head.headers.get('content-length') || '0', 10);
        if (Number.isFinite(len) && len < 15000) return false; // avoid tiny icons
        return true;
      } catch { return false; }
    }

    // If card already has a working image URL, return it
    if (card.cardImageUrl && await isValidImage(card.cardImageUrl)) {
      return res.json({ imageUrl: card.cardImageUrl });
    }

    // Try applicationUrl OG image
    if (card.applicationUrl) {
      try {
        const resp = await fetch(card.applicationUrl, { headers: { 'User-Agent': 'Mozilla/5.0 CCC' } });
        if (resp.ok) {
          const html = await resp.text();
          const $ = cheerio.load(html);
          const og = $('meta[property="og:image"]').attr('content') || $('meta[name="og:image"]').attr('content');
          if (og) {
            const ogAbs = new URL(og, card.applicationUrl).href;
            if (await isValidImage(ogAbs)) {
              await prisma.creditCard.update({ where: { id: cardId }, data: { cardImageUrl: ogAbs } });
              return res.json({ imageUrl: ogAbs });
            }
          }
        }
      } catch (e) {
        console.error('OG fetch failed', e.message);
      }
    }

    // Return fallback gradient
    return res.json({
      imageUrl: null,
      fallback: true,
      gradient: getCardGradient(card.issuer)
    });

  } catch (error) {
    console.error('Error in card image endpoint:', error);
    res.status(500).json({ error: 'Failed to get card image' });
  }
});

// Helper function to get card gradient based on issuer
function getCardGradient(issuer) {
  const gradients = {
    'Chase': 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
    'American Express': 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
    'Capital One': 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
    'Citi': 'linear-gradient(135deg, #0369a1 0%, #0ea5e9 100%)',
    'Discover': 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
    'Wells Fargo': 'linear-gradient(135deg, #b91c1c 0%, #dc2626 100%)',
    'Bank of America': 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
  };
  return gradients[issuer] || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
const HOST = '0.0.0.0'; // Listen on all network interfaces
app.listen(PORT, HOST, () => {
  console.log(`🚀 Server running at http://${HOST}:${PORT}`);
  console.log(`📊 API endpoints available on network`);
  console.log(`💳 Access from Tailscale at http://[your-tailscale-ip]:${PORT}`);
  console.log(`🌐 React app available at http://[your-tailscale-ip]:5173`);
  // Lightweight reminder dispatcher (hourly)
  setInterval(() => {
    sendDueReminders().then(r => {
      if (r && r.sent) console.log(`📧 Sent ${r.sent} reminder emails`);
    }).catch(() => {});
  }, 60 * 60 * 1000);
});
