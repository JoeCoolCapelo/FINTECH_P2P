const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

// Toutes les routes de wallet sont protégées
router.use(protect);

// @route   POST /api/wallet/deposit
// @desc    Ajouter de l'argent au solde (simule un dépôt Mobile Money / Virement)
// @access  Private
router.post('/deposit', async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Montant invalide pour le dépôt' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }

    user.balance += parseFloat(amount);
    await user.save();

    // Enregistrer la transaction dans l'historique
    const Transaction = require('../models/Transaction');
    await Transaction.create({
      userId: req.user._id,
      type: 'deposit',
      amount: parseFloat(amount),
      description: 'Dépôt via Mobile Money / Virement'
    });

    res.json({ message: 'Dépôt réussi', balance: user.balance });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors du dépôt', error: error.message });
  }
});

// @route   GET /api/wallet/transactions
// @desc    Récupérer l'historique des transactions
// @access  Private
router.get('/transactions', async (req, res) => {
  try {
    const Transaction = require('../models/Transaction');
    const transactions = await Transaction.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération des transactions', error: error.message });
  }
});

// @route   GET /api/wallet/balance
// @desc    Récupérer le solde actuel
// @access  Private
router.get('/balance', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ balance: user.balance });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération du solde', error: error.message });
  }
});

module.exports = router;
