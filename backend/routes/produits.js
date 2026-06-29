const express = require('express');
const router = express.Router();
const db = require('../db');

// Route qui recupère tous les produits de la DB
router.get('/', async(req, res) => {
    try{
        let[produits] = await db.query("SELECT * FROM produit");
        res.json(produits);
    } catch (error){
        res.status(500).json({
            msg : error.message
        });
    }
});

module.exports = router;
//creer les autres routes: ajout, modifier, supprimer,commander

// Route pour ajouter un produit
router.post('/', async (req, res) => {
    try {
        const { nom, prix, stock, image } = req.body;

        // Vérification simple des champs obligatoires
        if (!nom || prix === undefined || stock === undefined) {
            return res.status(400).json({
                msg: "Les champs nom, prix et stock sont obligatoires"
            });
        }

        const [resultat] = await db.query(
            "INSERT INTO produit (nom, prix, stock, image) VALUES (?, ?, ?, ?)",
            [nom, prix, stock, image || null]
        );

        res.status(201).json({
            msg: "Produit ajouté avec succès",
            id: resultat.insertId
        });
    } catch (error) {
        res.status(500).json({
            msg: error.message
        });
    }
});

// Route pour modifier un produit
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nom, prix, stock, image } = req.body;

        const [resultat] = await db.query(
            "UPDATE produit SET nom = ?, prix = ?, stock = ?, image = ? WHERE id = ?",
            [nom, prix, stock, image || null, id]
        );

        if (resultat.affectedRows === 0) {
            return res.status(404).json({
                msg: "Produit introuvable"
            });
        }

        res.json({
            msg: "Produit modifié avec succès"
        });
    } catch (error) {
        res.status(500).json({
            msg: error.message
        });
    }
});

// Route pour supprimer un produit
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [resultat] = await db.query(
            "DELETE FROM produit WHERE id = ?",
            [id]
        );

        if (resultat.affectedRows === 0) {
            return res.status(404).json({
                msg: "Produit introuvable"
            });
        }

        res.json({
            msg: "Produit supprimé avec succès"
        });
    } catch (error) {
        res.status(500).json({
            msg: error.message
        });
    }
});

module.exports = router;