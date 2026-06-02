const express = require('express');
const router = express.Router();
const Loan = require('../models/Loan');
const { protect } = require('../middleware/authMiddleware');

// Toutes les routes de prêts sont protégées
router.use(protect);

// @route   GET /api/loans
// @desc    Récupérer tous les prêts de l'utilisateur connecté
// @access  Private
router.get('/', async (req, res) => {
  try {
    const loans = await Loan.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(loans);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// @route   POST /api/loans
// @desc    Créer un nouveau prêt
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { borrower, principal, rate, dueDate } = req.body;

    if (!borrower || !principal || rate === undefined || !dueDate) {
      return res.status(400).json({ message: 'Veuillez remplir tous les champs obligatoires' });
    }

    if (principal <= 0) {
      return res.status(400).json({ message: 'Le montant doit être supérieur à 0' });
    }

    // Récupérer l'utilisateur pour vérifier/déduire son solde
    const User = require('../models/User');
    const user = await User.findById(req.user._id);

    // Vérifier si le solde est suffisant
    if (user.balance < principal) {
      return res.status(400).json({ message: 'Solde insuffisant pour accorder ce prêt' });
    }

    // Déduire le montant du solde
    user.balance -= principal;
    await user.save();

    // Calcul du solde restant initial (principal + intérêts)
    const totalWithInterest = parseFloat((principal + (principal * rate) / 100).toFixed(2));

    const loan = await Loan.create({
      userId: req.user._id,
      borrower,
      principal,
      rate,
      remainingBalance: totalWithInterest,
      dueDate,
    });

    // Enregistrer la transaction
    const Transaction = require('../models/Transaction');
    await Transaction.create({
      userId: req.user._id,
      type: 'loan_granted',
      amount: principal,
      description: `Prêt accordé à ${borrower}`
    });

    res.status(201).json(loan);
  } catch (error) {
    console.error('Erreur création prêt:', error);
    res.status(500).json({ message: 'Erreur lors de la création du prêt', error: error.message });
  }
});

// @route   POST /api/loans/:id/repay
// @desc    Enregistrer un remboursement partiel ou total
// @access  Private
router.post('/:id/repay', async (req, res) => {
  try {
    const { amount } = req.body;
    const loanId = req.params.id;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Montant de remboursement invalide' });
    }

    const loan = await Loan.findById(loanId);

    if (!loan) {
      return res.status(404).json({ message: 'Prêt non trouvé' });
    }

    // Vérifier que le prêt appartient à l'utilisateur
    if (loan.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Non autorisé' });
    }

    if (loan.status === 'remboursé' || loan.remainingBalance === 0) {
      return res.status(400).json({ message: 'Ce prêt est déjà intégralement remboursé' });
    }

    if (amount > loan.remainingBalance) {
      return res.status(400).json({ 
        message: `Le montant (${amount}) dépasse le solde restant (${loan.remainingBalance})` 
      });
    }

    // Mise à jour du solde du prêt
    loan.remainingBalance = parseFloat((loan.remainingBalance - amount).toFixed(2));
    
    // Mettre à jour le statut si solde à zéro
    if (loan.remainingBalance === 0) {
      loan.status = 'remboursé';
    }

    const updatedLoan = await loan.save();

    // Ajouter l'argent remboursé au portefeuille de l'utilisateur
    const User = require('../models/User');
    const user = await User.findById(req.user._id);
    user.balance += parseFloat(amount);
    await user.save();

    // Enregistrer la transaction de remboursement
    const Transaction = require('../models/Transaction');
    await Transaction.create({
      userId: req.user._id,
      type: 'loan_repayment',
      amount: parseFloat(amount),
      description: `Remboursement reçu pour le prêt de ${loan.borrower}`
    });

    res.json(updatedLoan);
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors du remboursement', error: error.message });
  }
});

// @route   DELETE /api/loans/:id
// @desc    Supprimer un prêt (seulement si soldé)
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id);

    if (!loan) {
      return res.status(404).json({ message: 'Prêt non trouvé' });
    }

    // Vérifier l'appartenance
    if (loan.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Non autorisé' });
    }

    await Loan.deleteOne({ _id: req.params.id });
    res.json({ message: 'Prêt supprimé avec succès', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la suppression', error: error.message });
  }
});

module.exports = router;
