/**
 * API Service - Simulates API calls using JSON data
 */

/**
 * Simulates API delay
 */
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Fetches user data
 */
export async function fetchUsers() {
  await delay();
  const response = await fetch('/data/user_data.json');
  return response.json();
}

/**
 * Fetches products data
 */
export async function fetchProducts() {
  await delay();
  const response = await fetch('/data/products.json');
  return response.json();
}

/**
 * Fetches customers data
 */
export async function fetchCustomers() {
  await delay();
  const response = await fetch('/data/customers.json');
  return response.json();
}

/**
 * Fetches warehouses data
 */
export async function fetchWarehouses() {
  await delay();
  const response = await fetch('/data/warehouses.json');
  return response.json();
}

/**
 * Fetches sales data
 */
export async function fetchSales() {
  await delay();
  const response = await fetch('/data/sales_data.json');
  return response.json();
}

/**
 * Authenticates user
 */
export async function authenticateUser(username, password) {
  await delay(800);
  const users = await fetchUsers();
  const user = users.find(u => u.username === username && u.password === password);
  
  if (user) {
    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;
    return { success: true, user: userWithoutPassword };
  }
  
  return { success: false, error: 'Invalid username or password' };
}


