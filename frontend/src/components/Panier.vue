<script setup>
const props = defineProps({
  articles: {
    type: Array,
    required: true
  },
  ouvert: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['supprimer', 'valider', 'fermer'])

const formatPrix = (prix) => new Intl.NumberFormat('fr-FR').format(prix) + ' FCFA'
</script>

<template>
  <div class="overlay" v-if="ouvert" @click="emit('fermer')"></div>

  <aside class="panier" :class="{ ouvert: ouvert }">
    <div class="panier-header">
      <h2>Votre panier</h2>
      <button class="btn-fermer" @click="emit('fermer')">&times;</button>
    </div>

    <div v-if="articles.length === 0" class="panier-vide">
      <p>Votre panier est vide</p>
    </div>

    <ul v-else class="liste-articles">
      <li v-for="article in articles" :key="article.produit.id" class="article">
        <div class="article-info">
          <p class="article-nom">{{ article.produit.nom }}</p>
          <p class="article-detail">{{ article.quantite }} × {{ formatPrix(article.produit.prix) }}</p>
        </div>
        <div class="article-actions">
          <span class="article-sous-total">{{ formatPrix(article.produit.prix * article.quantite) }}</span>
          <button class="btn-supprimer" @click="emit('supprimer', article.produit.id)" title="Retirer du panier">
            &times;
          </button>
        </div>
      </li>
    </ul>

    <div v-if="articles.length > 0" class="panier-footer">
      <div class="total-ligne">
        <span>Total ({{ articles.reduce((acc, a) => acc + a.quantite, 0) }} articles)</span>
        <span class="total-prix">{{ formatPrix(articles.reduce((acc, a) => acc + a.produit.prix * a.quantite, 0)) }}</span>
      </div>
      <button class="btn-valider" @click="emit('valider')">
        Valider la commande
      </button>
    </div>
  </aside>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 40;
}

.panier {
  position: fixed;
  top: 0;
  right: -380px;
  width: 360px;
  max-width: 90vw;
  height: 100vh;
  background: white;
  box-shadow: -4px 0 20px rgba(0, 0, 0, 0.1);
  z-index: 50;
  display: flex;
  flex-direction: column;
  transition: right 0.3s ease;
}

.panier.ouvert {
  right: 0;
}

.panier-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid #f1f3f5;
}

.panier-header h2 {
  font-size: 1.2rem;
  margin: 0;
  color: #1a1a1a;
}

.btn-fermer {
  background: none;
  border: none;
  font-size: 1.6rem;
  line-height: 1;
  cursor: pointer;
  color: #868e96;
  padding: 0;
}

.panier-vide {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #adb5bd;
}

.liste-articles {
  list-style: none;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  flex: 1;
}

.article {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px 20px;
  border-bottom: 1px solid #f1f3f5;
  gap: 10px;
}

.article-nom {
  font-weight: 600;
  font-size: 0.92rem;
  margin: 0 0 4px 0;
  color: #1a1a1a;
}

.article-detail {
  font-size: 0.82rem;
  color: #868e96;
  margin: 0;
}

.article-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.article-sous-total {
  font-weight: 600;
  font-size: 0.88rem;
  color: #1a1a1a;
  white-space: nowrap;
}

.btn-supprimer {
  background: #f1f3f5;
  border: none;
  border-radius: 50%;
  width: 26px;
  height: 26px;
  font-size: 1.1rem;
  line-height: 1;
  cursor: pointer;
  color: #e03131;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.btn-supprimer:hover {
  background: #ffe3e3;
}

.panier-footer {
  padding: 20px;
  border-top: 1px solid #f1f3f5;
}

.total-ligne {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
  font-size: 0.92rem;
  color: #495057;
}

.total-prix {
  font-size: 1.15rem;
  font-weight: 700;
  color: #e8590c;
}

.btn-valider {
  width: 100%;
  background: #e8590c;
  color: white;
  border: none;
  border-radius: 10px;
  padding: 14px;
  font-size: 0.98rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}

.btn-valider:hover {
  background: #d9480f;
}
</style>