// Datos de directorio para las entradas de Investigación.
module.exports = {
  layout: "layouts/entrada.html",
  seccion: "investigacion",
  // Todas las entradas se publican como borrador: se ven en el sitio con una
  // etiqueta y un aviso. `borrador: false` en el frontmatter lo quita y el
  // texto pasa a la parte de arriba de la lista de /investigacion/.
  // Si un texto revisado se modificó, `revision: 2026-11` muestra
  // "Revisado en noviembre de 2026" junto a la fecha.
  borrador: true,

  eleventyComputed: {
    // Los borradores se ven en `npm run dev` pero no se construyen para el sitio
    // publicado: devolver `false` cancela la página entera.
    permalink: (data) => {
      const enDesarrollo = process.env.ELEVENTY_RUN_MODE === "serve";
      if (data.draft === true && !enDesarrollo) return false;
      return `/investigacion/${data.page.fileSlug}/`;
    },
  },
};
