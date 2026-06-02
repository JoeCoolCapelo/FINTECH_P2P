const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Chargement des variables d'environnement
dotenv.config();

const app = express();

// ─── Middlewares ────────────────────────────────────────────────────────────
// CORS configuré pour accepter les requêtes de l'app locale (Expo)
app.use(cors());
// Parser le JSON
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Logging des requêtes pour le débogage
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ─── Connexion MongoDB ──────────────────────────────────────────────────────
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fintech_p2p');
    console.log(`MongoDB Connecté: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Erreur: ${error.message}`);
    process.exit(1);
  }
};
connectDB();

// ─── Routes ─────────────────────────────────────────────────────────────────
const authRoutes = require('./routes/auth');
const loanRoutes = require('./routes/loans');
const walletRoutes = require('./routes/wallet');
const { protect } = require('./middleware/authMiddleware');
const Loan = require('./models/Loan');

app.use('/api/auth', authRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/wallet', walletRoutes);

// Endpoint spécifique pour le Dashboard KPIs
// @route   GET /api/dashboard
// @desc    Récupérer les KPIs (total prêté, remboursé, actifs)
// @access  Private
app.get('/api/dashboard', protect, async (req, res) => {
  try {
    const loans = await Loan.find({ userId: req.user._id });
    
    let totalLoaned = 0;
    let totalPaid = 0;
    let activeLoans = 0;

    loans.forEach(loan => {
      const totalWithInterest = parseFloat((loan.principal + (loan.principal * loan.rate) / 100).toFixed(2));
      totalLoaned += loan.principal;
      
      const paid = parseFloat((totalWithInterest - loan.remainingBalance).toFixed(2));
      totalPaid += paid;

      if (loan.remainingBalance > 0) {
        activeLoans += 1;
      }
    });

    res.json({
      totalLoaned,
      totalPaid,
      activeLoans
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération du dashboard', error: error.message });
  }
});

// Route de base
app.get('/', (req, res) => {
  res.send('FinTech P2P Backend is running...');
});

// ─── Démarrage du serveur ───────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
  console.log(`Endpoints disponibles :`);
  console.log(`- POST   /api/auth/register`);
  console.log(`- POST   /api/auth/login`);
  console.log(`- GET    /api/loans`);
  console.log(`- POST   /api/loans`);
  console.log(`- POST   /api/loans/:id/repay`);
  console.log(`- DELETE /api/loans/:id`);
  console.log(`- GET    /api/dashboard`);
});
