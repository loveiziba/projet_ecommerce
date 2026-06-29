<script setup>
  import {ref, computed, onMounted} from 'vue';
  import api from './services/api'
  import ProduitCard from './components/ProduitCard.vue'
  import Panier from './components/Panier.vue'

  const produits = ref([]);
  const panier = ref([]); // tableau d'objets { produit, quantite }
  const panierOuvert = ref(false);
  const chargement = ref(true);
  const erreurChargement = ref('');
  const messageCommande = ref(null); // { type: 'succes' ou 'erreur', texte: '...' }
 
  const nombreArticlesPanier = computed(() => {
    return panier.value.reduce((acc, a) => acc + a.quantite, 0);
  });


  const chargerProduits = async() =>{
  chargement.value = true;
    erreurChargement.value = '';
    try {
      const res= await api.get('/produits');
      produits.value = res.data;
    } catch (err) {
      erreurChargement.value = "Impossible de charger les produits. Vérifiez que le serveur backend est lancé.";
    } finally {
      chargement.value = false;
    }
  }

  onMounted(() => {
    chargerProduits()
  });


const quantiteDansPanier = (produitId) => {
    const article = panier.value.find(a => a.produit.id === produitId);
    return article ? article.quantite : 0;
  }
 
  const ajouterAuPanier = ({ produit, quantite }) => {
    const dejaPresent = panier.value.find(a => a.produit.id === produit.id);
 
    if (dejaPresent) {
      dejaPresent.quantite += quantite;
    } else {
      panier.value.push({ produit, quantite });
    }
  }
 
  const supprimerDuPanier = (produitId) => {
    panier.value = panier.value.filter(a => a.produit.id !== produitId);
  }
 
  const validerCommande = async() => {
    messageCommande.value = null;
    try {
      const corpsRequete = {
        panier: panier.value.map(a => ({ id: a.produit.id, quantite: a.quantite }))
      };
      const res = await api.post('/commande', corpsRequete);
 
      messageCommande.value = {
        type: 'succes',
        texte: `Commande validée ! Numéro de commande : ${res.data.numeroCommande}`
      };
 
      panier.value = [];
      panierOuvert.value = false;
      await chargerProduits();
 
    } catch (err) {
      const texteErreur = err.response?.data?.msg || "Une erreur est survenue lors de la validation de la commande.";
      messageCommande.value = { type: 'erreur', texte: texteErreur };
    }
  }
 
  const fermerMessage = () => {
    messageCommande.value = null;
  }
</script>

<template>
  <div class="app">
    <header class="entete">
      <div class="entete-contenu">
        <h1 class="logo">Mini<span>Shop</span></h1>
        <button class="btn-panier" @click="panierOuvert = true">
          Panier
          <span v-if="nombreArticlesPanier > 0" class="compteur">{{ nombreArticlesPanier }}</span>
        </button>
      </div>
    </header>
 
    <main class="contenu-principal">
      <div v-if="messageCommande" class="bandeau-message" :class="messageCommande.type">
        <p>{{ messageCommande.texte }}</p>
        <button @click="fermerMessage">&times;</button>
      </div>
 
      <div v-if="chargement" class="etat-info">
        <p>Chargement des produits...</p>
      </div>
 
      <div v-else-if="erreurChargement" class="etat-info erreur">
        <p>{{ erreurChargement }}</p>
        <button class="btn-reessayer" @click="chargerProduits">Réessayer</button>
      </div>
 
      <div v-else class="grille-produits">
        <ProduitCard
          v-for="produit in produits"
          :key="produit.id"
          :produit="produit"
          :quantite-deja-au-panier="quantiteDansPanier(produit.id)"
          @ajouter="ajouterAuPanier"
        />
      </div>
    </main>
 
    <Panier
      :articles="panier"
      :ouvert="panierOuvert"
      @supprimer="supprimerDuPanier"
      @valider="validerCommande"
      @fermer="panierOuvert = false"
    />
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  background: #f8f9fa;
}
 
.entete {
  background: white;
  border-bottom: 1px solid #f1f3f5;
  position: sticky;
  top: 0;
  z-index: 30;
}
 
.entete-contenu {
  max-width: 1100px;
  margin: 0 auto;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
 
.logo {
  font-size: 1.4rem;
  font-weight: 800;
  color: #1a1a1a;
  margin: 0;
}
 
.logo span {
  color: #e8590c;
}
 
.btn-panier {
  position: relative;
  background: #1a1a1a;
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px 18px;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
}
 
.compteur {
  position: absolute;
  top: -8px;
  right: -8px;
  background: #e8590c;
  color: white;
  font-size: 0.72rem;
  font-weight: 700;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
 
.contenu-principal {
  max-width: 1100px;
  margin: 0 auto;
  padding: 32px 24px 64px;
}
 
.bandeau-message {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-radius: 10px;
  margin-bottom: 24px;
  font-size: 0.92rem;
}
 
.bandeau-message.succes {
  background: #ebfbee;
  color: #2b8a3e;
  border: 1px solid #b2f2bb;
}
 
.bandeau-message.erreur {
  background: #fff5f5;
  color: #c92a2a;
  border: 1px solid #ffc9c9;
}
 
.bandeau-message button {
  background: none;
  border: none;
  font-size: 1.3rem;
  cursor: pointer;
  color: inherit;
  line-height: 1;
}
 
.etat-info {
  text-align: center;
  padding: 60px 20px;
  color: #868e96;
}
 
.etat-info.erreur {
  color: #e03131;
}
 
.btn-reessayer {
  margin-top: 12px;
  background: #1a1a1a;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 20px;
  cursor: pointer;
}
 
.grille-produits {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
}
</style>
