/**
 * @file catalog.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Fixed lists of the app: piece types, materials, audiences, payment methods, removal reasons
 * and the reseller commission.
 */

export const PIECE_TYPES = ['Brinco', 'Colar', 'Anel', 'Pulseira', 'Tornozeleira'];

export const MATERIALS = {
  ouro: { label: 'Banhada a ouro', short: 'ouro', dot: '#C9A55C', background: '#F7F0E1' },
  prata: { label: 'Prata 925', short: 'prata 925', dot: '#9DA3AB', background: '#EEF0F3' },
  rodio: { label: 'Banhada a ródio', short: 'ródio', dot: '#A9AEB6', background: '#F1F2F4' },
  rose: { label: 'Banhada a ouro rosé', short: 'rosé', dot: '#C8968A', background: '#F8EDE9' }
};

export const AUDIENCES = ['Feminino', 'Masculino', 'Unissex'];

export const PAYMENT_METHODS = ['Pix', 'Dinheiro', 'Cartão', 'Vai pagar depois'];

export const REMOVAL_REASONS = [
  'Com defeito',
  'Perdida',
  'Devolvida ao fornecedor',
  'Presente ou uso próprio',
  'Cadastrei errado'
];

export const LOST_REASON = 'Perdida';

export const PIECE_STATUS = {
  STOCK: 'stock',
  RESELLER: 'reseller',
  SOLD: 'sold',
  REMOVED: 'removed'
};

export const STATUS_LABELS = {
  stock: 'No estoque',
  reseller: 'Com revendedora',
  sold: 'Vendida',
  removed: 'Fora do estoque'
};

// Commission of every reseller, set by the owner: 10% of what she sells.
export const COMMISSION_RATE = 0.1;

// Convention: longest name or city accepted, the same limit as in firestore.rules.
export const NAME_MAX_LENGTH = 80;
// Convention: longest WhatsApp number text accepted, the same limit as in firestore.rules.
export const PHONE_MAX_LENGTH = 30;

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Gives the label, placeholder and prefix of the size field for a piece type.
 *
 * @param type - piece type
 * @return object with label, placeholder and prefix
 */
export function sizeInfo(type) {
  if (type === 'Anel') return { label: 'Aro (tamanho do anel)', placeholder: 'Ex.: 16', prefix: 'Aro ' };
  if (type === 'Brinco') return { label: 'Tamanho (se quiser)', placeholder: 'Ex.: 2 cm', prefix: '' };
  return { label: 'Comprimento', placeholder: 'Ex.: 45 cm', prefix: '' };
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Writes the size of a piece the way it is shown to the user.
 *
 * @param piece - piece with type and size
 * @return size text, or an empty string when the piece has no size
 */
export function sizeText(piece) {
  return piece.size ? sizeInfo(piece.type).prefix + piece.size : '';
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Builds the default name of a new piece from its type and material.
 *
 * @param type - piece type
 * @param material - material key
 * @return piece name
 */
export function defaultPieceName(type, material) {
  return type + ' ' + MATERIALS[material].short;
}
