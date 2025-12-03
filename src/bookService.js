/**
 * Obtiene todos los libros del catálogo.
 * @returns {Promise<Array<object>>} Lista de libros.
 */
export async function getAllBooks() {
    const res = await fetch(BOOKS_API_URL);
    if (!res.ok) {
        throw new Error("Error al obtener el catálogo de libros.");
    }
    return await res.json();
}

/**
 * Crea un nuevo libro (CRUD: Create).
 * @param {object} newBookData - Datos del nuevo libro (título, autor, anio, urlImagen).
 * @returns {Promise<object>} El libro creado.
 */
export async function createBook(newBookData) {
    const res = await fetch(BOOKS_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBookData),
    });

    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Error al crear el libro.");
    }
    return await res.json();
}

/**
 * Actualiza un libro existente (CRUD: Update).
 * @param {string} bookId - ID del libro.
 * @param {object} updatedData - Datos a actualizar.
 * @returns {Promise<object>} El libro actualizado.
 */
export async function updateBook(bookId, updatedData) {
    const res = await fetch(`${BOOKS_API_URL}/${bookId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
    });

    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Error al actualizar el libro.");
    }
    return await res.json();
}

/**
 * Elimina un libro (CRUD: Delete).
 * @param {string} bookId - ID del libro.
 * @returns {Promise<void>}
 */
export async function deleteBook(bookId) {
    const res = await fetch(`${BOOKS_API_URL}/${bookId}`, {
        method: "DELETE",
    });

    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Error al eliminar el libro.");
    }
}