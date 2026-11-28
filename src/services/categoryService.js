import * as categoryRepo from '../repositories/categoryRepository.js';
import * as productRepo from '../repositories/productRepository.js';
import httpError from './httpError.js';

async function getAllCategories() {
  return categoryRepo.getAll();
}

async function getCategoryById(id) {
  const category = await categoryRepo.getById(id);
  if (!category) throw httpError(404, `Catégorie ${id} introuvable`);
  return category;
}

async function createCategory(name) {
  return categoryRepo.create(name);
}

async function updateCategory(id, name) {
  await getCategoryById(id);
  return categoryRepo.update(id, name);
}

async function deleteCategory(id) {
  await getCategoryById(id);
  const products = await productRepo.getAll();
  const linked = products.filter((p) => p.category_id === Number(id));
  await categoryRepo.remove(id);
  return { message: `Catégorie ${id} supprimée`, produitsDetaches: linked.length };
}

export { getAllCategories, getCategoryById, createCategory, updateCategory, deleteCategory };
