const express = require('express');
const router = express.Router();
const db = require('../db');

// Route pour valider une commande
// Reçoit : { "panier": [ { "id": 1, "quantite": 2 }, { "id": 3, "quantite": 1 } ] }
router.post('/', async (req, res) => {
    const { panier } = req.body;

    if (!panier || !Array.isArray(panier) || panier.length === 0) {
        return res.status(400).json({
            msg: "Le panier est vide ou invalide"
        });
    }

    // On récupère une connexion dédiée du pool pour pouvoir faire une vraie transaction
    const connexion = await db.getConnection();

    try {
        await connexion.beginTransaction();

        // 1. Vérification du stock pour chaque produit du panier
        for (const article of panier) {
            const [rows] = await connexion.query(
                "SELECT id, nom, stock FROM produit WHERE id = ? FOR UPDATE",
                [article.id]
            );

            if (rows.length === 0) {
                await connexion.rollback();
                return res.status(400).json({
                    msg: `Le produit avec l'id ${article.id} n'existe pas`
                });
            }

            const produit = rows[0];

            if (produit.stock < article.quantite) {
                await connexion.rollback();
                return res.status(400).json({
                    msg: `Stock insuffisant pour "${produit.nom}" (stock disponible: ${produit.stock}, demandé: ${article.quantite})`
                });
            }
        }

        // 2. Mise à jour du stock (soustraction) pour chaque produit
        for (const article of panier) {
            await connexion.query(
                "UPDATE produit SET stock = stock - ? WHERE id = ?",
                [article.quantite, article.id]
            );
        }

        // Tout s'est bien passé, on valide la transaction
        await connexion.commit();

        // 3. Génération d'un numéro de commande aléatoire
        const numeroCommande = "CMD-" + Math.floor(100000 + Math.random() * 900000);

        res.status(201).json({
            msg: "Commande validée avec succès",
            numeroCommande: numeroCommande
        });

    } catch (error) {
        await connexion.rollback();
        res.status(500).json({
            msg: error.message
        });
    } finally {
        // On libère toujours la connexion, même en cas d'erreur
        connexion.release();
    }
});

module.exports = router;