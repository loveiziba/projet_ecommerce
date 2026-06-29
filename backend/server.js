const express = require('express');
const cors = require ('cors');

const app = express();
const produitRoute = require('./routes/produits');
const commandeRoute = require('./routes/commande');


//Middleware
app.use(cors());
app.use(express.json());
app.use('/api/produits', produitRoute);
app.use('/api/commande', commandeRoute);
// Appel Route produit
app.listen(3000,() =>{
    console.log("Serveur ecommerce lancé sur le port 3000");
})