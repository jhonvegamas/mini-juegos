/* Palabras y categorías para El Impostor.
   Cada ronda se sortea una categoría y una palabra al azar. */
window.IMPOSTOR_DATOS = {
  categorias: [
    {
      nombre: "Comida",
      palabras: ["Paella", "Pizza", "Tortilla", "Hamburguesa", "Helado", "Chocolate", "Café", "Queso", "Manzana", "Sopa", "Tacos", "Arepa", "Asado", "Empanada", "Ensalada", "Galleta", "Mermelada", "Aguacate", "Palomitas", "Flan"]
    },
    {
      nombre: "Animales",
      palabras: ["Elefante", "Pingüino", "Delfín", "Jirafa", "Pulpo", "Hormiga", "Murciélago", "Tortuga", "León", "Ballena", "Búho", "Camello", "Cangrejo", "Mariposa", "Serpiente", "Koala", "Loro", "Tiburón", "Araña", "Caballo"]
    },
    {
      nombre: "Lugares",
      palabras: ["Playa", "Hospital", "Escuela", "Aeropuerto", "Supermercado", "Cine", "Museo", "Parque", "Desierto", "Montaña", "Restaurante", "Gimnasio", "Biblioteca", "Cascada", "Castillo", "Mercado", "Zoológico", "Piscina", "Selva", "Isla"]
    },
    {
      nombre: "Objetos",
      palabras: ["Paraguas", "Espejo", "Linterna", "Almohada", "Tijeras", "Mochila", "Vela", "Escalera", "Imán", "Cuchara", "Peine", "Jabón", "Toalla", "Cartera", "Ventilador", "Microondas", "Aspiradora", "Botella", "Sombrilla", "Brújula"]
    },
    {
      nombre: "Deportes",
      palabras: ["Fútbol", "Baloncesto", "Tenis", "Natación", "Ciclismo", "Boxeo", "Patinaje", "Surf", "Golf", "Voleibol", "Gimnasia", "Esquí", "Béisbol", "Atletismo", "Karate", "Escalada", "Remo", "Equitación", "Rugby", "Senderismo"]
    },
    {
      nombre: "Profesiones",
      palabras: ["Bombero", "Médico", "Profesor", "Cocinero", "Astronauta", "Dentista", "Policía", "Peluquero", "Panadero", "Agricultor", "Piloto", "Cartero", "Pintor", "Juez", "Enfermero", "Músico", "Actor", "Arquitecto", "Fontanero", "Veterinario"]
    },
    {
      nombre: "Naturaleza",
      palabras: ["Volcán", "Arcoíris", "Tormenta", "Bosque", "Luna", "Estrella", "Rayo", "Nieve", "Huracán", "Cueva", "Marea", "Cometa", "Terremoto", "Aurora", "Rocío", "Granizo"]
    },
    {
      nombre: "Personajes",
      palabras: ["Superhéroe", "Vampiro", "Zombi", "Pirata", "Robot", "Dragón", "Fantasma", "Bruja", "Sirena", "Detective", "Payaso", "Monstruo", "Princesa", "Ninja", "Vaquero", "Hada"]
    },
    {
      nombre: "Música",
      palabras: ["Guitarra", "Piano", "Batería", "Violín", "Tambor", "Flauta", "Micrófono", "Concierto", "Karaoke", "Orquesta", "Trompeta", "Saxofón", "Acordeón", "Maracas", "Campana", "Silbato"]
    },
    {
      nombre: "Tecnología",
      palabras: ["Móvil", "Ordenador", "Internet", "Videojuego", "Contraseña", "Wifi", "Dron", "Impresora", "Teclado", "Cámara", "Emoji", "Red social", "Satélite", "Videollamada", "Consola", "Nube"]
    },
    {
      nombre: "Ropa",
      palabras: ["Sombrero", "Corbata", "Zapatilla", "Abrigo", "Bufanda", "Guantes", "Gafas de sol", "Vestido", "Vaqueros", "Pijama", "Calcetines", "Impermeable", "Traje de baño", "Anillo", "Pendientes", "Chaleco", "Gorro", "Sandalias"]
    },
    {
      nombre: "Transporte",
      palabras: ["Avión", "Bicicleta", "Tren", "Barco", "Coche", "Cohete", "Helicóptero", "Submarino", "Autobús", "Patinete", "Motocicleta", "Tranvía", "Camión", "Globo aerostático", "Canoa", "Tractor"]
    },
    {
      nombre: "Casa",
      palabras: ["Nevera", "Sofá", "Ducha", "Cama", "Ventana", "Jardín", "Garaje", "Despertador", "Cafetera", "Cortina", "Armario", "Fregona", "Escoba", "Bañera", "Televisión", "Chimenea"]
    },
    {
      nombre: "Fiestas",
      palabras: ["Cumpleaños", "Boda", "Piñata", "Regalos", "Tarta", "Disfraz", "Globos", "Confeti", "Fuegos artificiales", "Carnaval", "Halloween", "Navidad", "Nochevieja", "Despedida", "Brindis", "Serpentina"]
    },
    {
      nombre: "Escuela",
      palabras: ["Pizarra", "Examen", "Recreo", "Cuaderno", "Lápiz", "Goma de borrar", "Regla", "Mapa", "Uniforme", "Tarea", "Aula", "Director", "Notas", "Bolígrafo", "Compás", "Diccionario"]
    },
    {
      nombre: "Cuerpo",
      palabras: ["Codo", "Rodilla", "Ombligo", "Pestaña", "Talón", "Hombro", "Dedo", "Lengua", "Ceja", "Tobillo", "Barbilla", "Pulmón", "Corazón", "Cerebro", "Bigote", "Uña"]
    },
    {
      nombre: "Acciones",
      palabras: ["Correr", "Saltar", "Dormir", "Cocinar", "Bailar", "Estornudar", "Nadar", "Bostezar", "Llorar", "Reír", "Volar", "Gatear", "Saludar", "Esconderse", "Silbar", "Roncar", "Abrazar", "Tropezar", "Parpadear", "Barrer"]
    },
    {
      nombre: "Cuentos",
      palabras: ["Caperucita Roja", "Cenicienta", "Blancanieves", "Pinocho", "Peter Pan", "El Patito Feo", "Los Tres Cerditos", "Alicia en el País de las Maravillas", "El Mago de Oz", "Rapunzel", "Aladino", "La Bella Durmiente", "Robin Hood", "Drácula", "Frankenstein", "El Principito"]
    }
  ]
};
