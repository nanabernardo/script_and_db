const {
  createUser,
  findUserByEmail,
  listUsersWithOrders,
  getOrdersByEmail,
  createOrderByEmail,
} = require("./db");

function seed() {
  try {
    createUser("Ana", "ana@exemplo.com");
  } catch {}
  try {
    createUser("João", "joao@exemplo.com");
  } catch {}
  try {
    createUser("Maria", "maria@exemplo.com");
  } catch {}

  try {
    createOrderByEmail("ana@exemplo.com", "camisa", 2);
  } catch {}
  try {
    createOrderByEmail("joao@exemplo.com", "calça", 1);
  } catch {}
  try {
    createOrderByEmail("maria@exemplo.com", "tênis", 3);
  } catch {}
}

function demo() {
  console.log("== Seeding...");
  seed();

  console.log("/n== Todos os usuários com pedidos: ");
  const users = listUsersWithOrders();
  console.dir(users, { depth: null });

  const email = "ana@exemplo.com";
  console.log(`/n== Pedidos por email (${email}):`);
  console.table(getOrdersByEmail(email));

  console.log("/n== Buscar usuário por email (maria@exemplo.com):");
  console.log(findUserByEmail("maria@exemplo.com"));
}

demo();
