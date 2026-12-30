# Ingeniero Custom — procedimiento obligatorio para fotografías

Desde el 30/12/2026, cualquier fotografía nueva o sustituida en la web (home, páginas de servicios, blog, guía de estilos y futuras páginas) debe pasar por este procedimiento antes de su publicación.

1. Seleccionar una fotografía real y comprobar visualmente que representa el modelo/estilo descrito. Si la fuente no es propia, verificar que su licencia permite reutilización comercial y transformación. No utilizar enlaces directos a servidores externos como imagen de la web. Si no puede descargarse o comprobarse la licencia, sustituirla por otra fotografía apta.
2. Conservar el original fuera del contenido servido o en el repositorio si ya existe; no borrar los originales ni publicar datos EXIF personales. Crear dos versiones WebP locales: miniatura de hasta 480 px de ancho (calidad 78) y versión de artículo de hasta 960 px (calidad 82), o hasta 1200 px para portadas amplias. No ampliar imágenes pequeñas, mantener proporciones y evitar recortes del archivo. Ajustar calidad si hace falta: objetivo de 100 KB para miniaturas y 250 KB para fotos de artículo, sin degradar excesivamente el detalle.
3. Guardar los archivos en `/imgs/styles/`, `/imgs/blog/` u otra carpeta local apropiada, con nombres descriptivos. Usar `scripts/optimize-photo.py` para generar las variantes. Reutilizar la misma imagen optimizada en diferentes páginas, sin duplicar archivos innecesariamente.
4. Insertar el WebP local con `alt` descriptivo y dimensiones reales `width` y `height`. Usar `decoding="async"` y `loading="lazy"` fuera de la primera pantalla. Reservar `loading="eager"` y `fetchpriority="high"` para la imagen principal visible. Las tarjetas utilizan miniaturas; los artículos, la versión grande. Para fondos CSS usar WebP local y no introducir imágenes remotas.
5. Conservar junto a la foto su autor, enlace a la ficha original, licencia y aviso de redimensionado/conversión WebP. Actualizar los créditos y el texto alternativo cuando se sustituya una foto. Respetar CC BY-SA en las versiones derivadas. No modificar logos, iconos o documentos como si fueran fotografías.
6. Antes de publicar ejecutar `npm run check:photos` para validar blog y estilos y también `npm run check:photos -- --base <commit anterior>` para revisar nuevas referencias en el resto de páginas HTML. Verificar los archivos y comprobar la página publicada con una navegación real. No publicar enlaces de imagen fallidos.

Ejemplo:
```sh
python -m pip install Pillow
python scripts/optimize-photo.py /ruta/original.jpg --output imgs/styles --name harley-bobber
npm run check:photos
```
