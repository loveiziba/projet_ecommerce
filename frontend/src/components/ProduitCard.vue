<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  produit: {
    type: Object,
    required: true
  },
  quantiteDejaAuPanier: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['ajouter'])

const quantite = ref(1)

const stockRestant = computed(() => props.produit.stock - props.quantiteDejaAuPanier)
const enRupture = computed(() => props.produit.stock <= 0)
const quantiteInvalide = computed(() => quantite.value > stockRestant.value || quantite.value < 1)

// Utilise l'URL d'image stockée en base de données pour ce produit.
// Si le champ est vide ou que l'image ne charge pas, on affiche un placeholder.
const imagePlaceholder = 'https://placehold.co/400x300?text=Image+indisponible'
const imageUrl = computed(() => props.produit.image || imagePlaceholder)

function surErreurImage(event) {
  event.target.src = imagePlaceholder
}

const formatPrix = (prix) => new Intl.NumberFormat('fr-FR').format(prix) + ' FCFA'

function ajouterAuPanier() {
  if (quantiteInvalide.value || enRupture.value) return
  emit('ajouter', { produit: props.produit, quantite: quantite.value })
  quantite.value = 1
}
</script>

<template>
  <div class="carte-produit" :class="{ 'en-rupture': enRupture }">
    <div class="image-wrapper">
      <img :src="imageUrl" :alt="produit.nom" loading="lazy" @error="surErreurImage" />
      <span v-if="enRupture" class="badge-rupture">Rupture de stock</span>
    </div>

    <div class="contenu">
      <h3 class="nom">{{ produit.nom }}</h3>
      <p class="prix">{{ formatPrix(produit.prix) }}</p>
      <p class="stock" :class="{ 'stock-faible': stockRestant <= 5 && stockRestant > 0 }">
        {{ stockRestant }} en stock
      </p>

      <div class="actions" v-if="!enRupture">
        <input
          type="number"
          v-model.number="quantite"
          :max="stockRestant"
          min="1"
          class="input-quantite"
        />
        <button
          class="btn-ajouter"
          :disabled="quantiteInvalide"
          @click="ajouterAuPanier"
        >
          Ajouter au panier
        </button>
      </div>
      <button v-else class="btn-ajouter" disabled>
        Indisponible
      </button>

      <p v-if="quantiteInvalide && !enRupture" class="message-erreur">
        Quantité supérieure au stock disponible
      </p>
    </div>
  </div>
</template>

<style scoped>
.carte-produit {
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  display: flex;
  flex-direction: column;
}

.carte-produit:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.carte-produit.en-rupture {
  opacity: 0.7;
}

.image-wrapper {
  position: relative;
  width: 100%;
  height: 200px;
  background: #f1f3f5;
}

.image-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.badge-rupture {
  position: absolute;
  top: 12px;
  right: 12px;
  background: #e03131;
  color: white;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 20px;
}

.contenu {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.nom {
  font-size: 1.05rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.prix {
  font-size: 1.2rem;
  font-weight: 700;
  color: #e8590c;
  margin: 0;
}

.stock {
  font-size: 0.85rem;
  color: #868e96;
  margin: 0 0 8px 0;
}

.stock-faible {
  color: #e8590c;
  font-weight: 600;
}

.actions {
  display: flex;
  gap: 8px;
  margin-top: auto;
}

.input-quantite {
  width: 60px;
  padding: 10px 8px;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  text-align: center;
  font-size: 0.95rem;
}

.btn-ajouter {
  flex: 1;
  background: #1a1a1a;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}

.btn-ajouter:hover:not(:disabled) {
  background: #e8590c;
}

.btn-ajouter:disabled {
  background: #ced4da;
  cursor: not-allowed;
}

.message-erreur {
  font-size: 0.78rem;
  color: #e03131;
  margin: 4px 0 0 0;
}
</style>