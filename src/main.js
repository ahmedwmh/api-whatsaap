// Import validation and security functions
import { validatePhone, validateName, validateMessage } from './utils/validation.js';
import { checkRateLimit, escapeHtml } from './utils/security.js';
import { generateOTP, sendOTP, verifyOTP } from './utils/otp.js';

// API Configuration
const API_URL = 'http://localhost:3000/users';
const ULTRA_MSG_TOKEN = '';
const ULTRA_MSG_INSTANCE = '';
const ULTRA_MSG_URL = `https://api.ultramsg.com/${ULTRA_MSG_INSTANCE}/messages/chat`;

// ============================================
// STEP 1: Function to Get All Users (READ)
// ============================================
function getAllUsers() {
  return fetch(API_URL)
    .then(response => response.json())
    .catch(error => {
      console.log('Error getting users:', error);
      return [];
    });
}

// Store all users for filtering and sorting
let allUsers = [];
let currentSearchTerm = '';

// Store pending user data while waiting for OTP verification
let pendingUser = null;

// ============================================
// STEP 2: Function to Display Users
// ============================================
function displayUsers(usersToShow = null) {
  const users = usersToShow || allUsers;
  const usersList = document.getElementById('usersList');
  
  if (users.length === 0) {
    usersList.innerHTML = '<p class="no-users">No users found. Add a user to get started!</p>';
    return;
  }

  let html = '<div class="users-grid">';
  
  users.forEach(user => {
    // Escape HTML to prevent XSS attacks
    const safeName = escapeHtml(user.name);
    const safePhone = escapeHtml(user.phone);
    
    html += `
      <div class="user-card">
        <div class="user-info">
          <h3>${safeName}</h3>
          <p class="user-phone">📱 ${safePhone}</p>
        </div>
        <div class="user-actions">
          <button onclick="sendMessage('${safePhone.replace(/'/g, "\\'")}')" class="btn-send" title="Send Message">💬 Send</button>
          <button onclick="editUser('${String(user.id).replace(/'/g, "\\'")}')" class="btn-edit" title="Edit User">✏️ Edit</button>
          <button onclick="deleteUser('${String(user.id).replace(/'/g, "\\'")}')" class="btn-delete" title="Delete User">🗑️ Delete</button>
        </div>
      </div>
    `;
  });
  
  html += '</div>';
  usersList.innerHTML = html;
}

// ============================================
// STEP 3: Function to Add User (CREATE)
// ============================================
function addUser(name, phone) {
  // Check rate limit (DOS protection)
  if (!checkRateLimit()) {
    alert('Too many requests! Please wait a moment.');
    return Promise.reject('Rate limit exceeded');
  }

  // Validate and sanitize inputs
  const validatedName = validateName(name);
  const validatedPhone = validatePhone(phone);

  if (!validatedName || !validatedPhone) {
    alert('Please enter valid name and phone number.');
    return Promise.reject('Invalid input');
  }

  const newUser = {
    name: validatedName,
    phone: validatedPhone
  };

  return fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(newUser)
  })
    .then(response => response.json())
    .catch(error => {
      console.log('Error adding user:', error);
      alert('Error adding user. Please try again.');
    });
}

// ============================================
// STEP 4: Function to Update User (UPDATE)
// ============================================
function updateUser(id, name, phone) {
  // Check rate limit
  if (!checkRateLimit()) {
    alert('Too many requests! Please wait a moment.');
    return Promise.reject('Rate limit exceeded');
  }

  // Validate and sanitize inputs
  const validatedName = validateName(name);
  const validatedPhone = validatePhone(phone);

  if (!validatedName || !validatedPhone) {
    alert('Please enter valid name and phone number.');
    return Promise.reject('Invalid input');
  }

  const updatedUser = {
    name: validatedName,
    phone: validatedPhone
  };

  return fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updatedUser)
  })
    .then(response => response.json())
    .catch(error => {
      console.log('Error updating user:', error);
      alert('Error updating user. Please try again.');
    });
}


// ============================================
// STEP 6: Function to Edit User
// ============================================
function editUser(id) {
  const user = allUsers.find(u => String(u.id) === String(id));
  if (!user) {
    alert('User not found!');
    return;
  }

  const newName = prompt('Enter new name:', user.name);
  if (newName === null) return;

  let newPhone = prompt('Enter new phone:', user.phone);
  if (newPhone === null) return;

  // Auto-format phone number
  newPhone = validatePhone(newPhone);
  if (!newPhone) {
    alert('Invalid phone number format.');
    return;
  }

  updateUser(id, newName, newPhone).then(() => {
    // Reload all users after updating
    return getAllUsers();
  }).then(users => {
    allUsers = users;
    applyFiltersAndSort();
  }).catch(() => {
    // Error already handled in updateUser function
  });
}

// ============================================
// STEP 7: Function to Send Single Message
// ============================================
function sendMessage(phone) {
  // Check rate limit
  if (!checkRateLimit()) {
    alert('Too many requests! Please wait a moment.');
    return;
  }

  const message = prompt('Enter your message:');
  if (!message) return;

  // Validate message
  const validatedMessage = validateMessage(message);
  if (!validatedMessage) {
    alert('Please enter a valid message.');
    return;
  }

  const myHeaders = new Headers();
  myHeaders.append("Content-Type", "application/x-www-form-urlencoded");

  const urlencoded = new URLSearchParams();
  urlencoded.append("token", ULTRA_MSG_TOKEN);
  urlencoded.append("to", phone);
  urlencoded.append("body", validatedMessage);

  const requestOptions = {
    method: 'POST',
    headers: myHeaders,
    body: urlencoded,
    redirect: 'follow'
  };

  fetch(ULTRA_MSG_URL, requestOptions)
    .then(response => response.text())
    .then(result => {
      console.log('Message sent:', result);
      alert('Message sent successfully!');
    })
    .catch(error => {
      console.log('Error sending message:', error);
      alert('Error sending message. Check console for details.');
    });
}

// ============================================
// STEP 8: Function to Send Bulk Messages
// ============================================
function sendBulkMessage(message) {
  if (allUsers.length === 0) {
    alert('No users to send messages to!');
    return;
  }

  // Validate message
  const validatedMessage = validateMessage(message);
  if (!validatedMessage) {
    alert('Please enter a valid message.');
    return;
  }

  let successCount = 0;
  let failCount = 0;

  allUsers.forEach((user, index) => {
    setTimeout(() => {
      // Check rate limit for each message
      if (!checkRateLimit()) {
        failCount++;
        if (successCount + failCount === allUsers.length) {
          alert(`Bulk message completed! Success: ${successCount}, Failed: ${failCount}`);
        }
        return;
      }

      const myHeaders = new Headers();
      myHeaders.append("Content-Type", "application/x-www-form-urlencoded");

      const urlencoded = new URLSearchParams();
      urlencoded.append("token", ULTRA_MSG_TOKEN);
      urlencoded.append("to", user.phone);
      urlencoded.append("body", validatedMessage);

      const requestOptions = {
        method: 'POST',
        headers: myHeaders,
        body: urlencoded,
        redirect: 'follow'
      };

      fetch(ULTRA_MSG_URL, requestOptions)
        .then(response => response.text())
        .then(result => {
          console.log(`Message sent to ${user.name}:`, result);
          successCount++;
          if (successCount + failCount === allUsers.length) {
            alert(`Bulk message completed! Success: ${successCount}, Failed: ${failCount}`);
          }
        })
        .catch(error => {
          console.log(`Error sending to ${user.name}:`, error);
          failCount++;
          if (successCount + failCount === allUsers.length) {
            alert(`Bulk message completed! Success: ${successCount}, Failed: ${failCount}`);
          }
        });
    }, index * 500); // Wait 500ms between each message
  });
}

// ============================================
// STEP 10: Function to Search Users
// ============================================
function searchUsers(searchTerm) {
  currentSearchTerm = searchTerm.toLowerCase().trim();
  applyFiltersAndSort();
}

// ============================================
// STEP 14: Function to Apply Filters and Sort
// ============================================
function applyFiltersAndSort() {
  let filtered = allUsers;
  
  // Apply search filter
  if (currentSearchTerm !== '') {
    filtered = allUsers.filter(user => {
      return user.name.toLowerCase().includes(currentSearchTerm) || 
             user.phone.includes(currentSearchTerm);
    });
  }
  
  // Apply sort
  sortAndDisplayUsers(filtered);
}

// ============================================
// STEP 11: Function to Sort Users
// ============================================
function sortUsers(users, sortBy) {
  const sorted = [...users];
  
  if (sortBy === 'name-asc') {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === 'name-desc') {
    sorted.sort((a, b) => b.name.localeCompare(a.name));
  }
  
  return sorted;
}

// ============================================
// STEP 12: Function to Sort and Display
// ============================================
function sortAndDisplayUsers(usersToSort = null) {
  const users = usersToSort || allUsers;
  const sortSelect = document.getElementById('sortSelect');
  const sortBy = sortSelect ? sortSelect.value : 'name-asc';
  const sorted = sortUsers(users, sortBy);
  displayUsers(sorted);
}

// ============================================
// STEP 13: Function to Toggle Bulk Form
// ============================================
function toggleBulkForm() {
  const formContainer = document.getElementById('bulkMessageFormContainer');
  const toggleButton = document.getElementById('toggleBulkForm');
  
  if (formContainer.style.display === 'none') {
    formContainer.style.display = 'block';
    toggleButton.innerHTML = '<span>✖️</span> Hide Bulk Message';
  } else {
    formContainer.style.display = 'none';
    toggleButton.innerHTML = '<span>📨</span> Send Bulk Message';
    document.getElementById('bulkMessage').value = '';
  }
}

// ============================================
// STEP 9: Event Listeners
// ============================================
document.addEventListener('DOMContentLoaded', function() {
  // Load and display users when page loads
  getAllUsers().then(users => {
    allUsers = users;
    applyFiltersAndSort();
  });

  // Handle Add User Form - Step 1: Send OTP
  document.getElementById('addUserForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('userName').value;
    let phone = document.getElementById('userPhone').value;
    
    // Validate inputs
    if (!name || !phone) {
      alert('Please enter both name and phone number.');
      return;
    }
    
    // Auto-format phone number (add +964 if missing)
    phone = validatePhone(phone);
    document.getElementById('userPhone').value = phone;
    
    // Validate name
    const validatedName = validateName(name);
    if (!validatedName) {
      alert('Please enter a valid name.');
      return;
    }
    
    // Check rate limit
    if (!checkRateLimit()) {
      alert('Too many requests! Please wait a moment.');
      return;
    }
    
    // Store pending user data
    pendingUser = {
      name: validatedName,
      phone: phone
    };
    
    // Generate and send OTP
    const otp = generateOTP();
    document.getElementById('addUserBtn').disabled = true;
    document.getElementById('addUserBtn').textContent = 'Sending OTP...';
    
    sendOTP(phone, otp).then(success => {
      document.getElementById('addUserBtn').disabled = false;
      document.getElementById('addUserBtn').textContent = 'Send OTP & Add User';
      
      if (success) {
        // Show OTP input section
        document.getElementById('otpSection').style.display = 'block';
        document.getElementById('userName').disabled = true;
        document.getElementById('userPhone').disabled = true;
        document.getElementById('addUserBtn').style.display = 'none';
        document.getElementById('otpInput').focus();
        alert('OTP sent to your phone! Please check your messages.');
      } else {
        alert('Failed to send OTP. Please try again.');
        pendingUser = null;
      }
    });
  });















  

  // Handle OTP Verification - Step 2: Verify and Add User
  document.getElementById('verifyOTPBtn').addEventListener('click', function() {
    if (!pendingUser) {
      alert('No pending user. Please start over.');
      return;
    }
    
    const enteredOTP = document.getElementById('otpInput').value;
    
    if (!enteredOTP || enteredOTP.length !== 6) {
      alert('Please enter a valid 6-digit OTP code.');
      return;
    }
    
    // Verify OTP
    const verification = verifyOTP(pendingUser.phone, enteredOTP);
    
    if (!verification.valid) {
      alert(verification.message);
      document.getElementById('otpInput').value = '';
      document.getElementById('otpInput').focus();
      return;
    }
    
    // OTP is valid - add the user
    document.getElementById('verifyOTPBtn').disabled = true;
    document.getElementById('verifyOTPBtn').textContent = 'Adding User...';
    
    addUser(pendingUser.name, pendingUser.phone).then(() => {
      // Reload all users after adding
      return getAllUsers();
    }).then(users => {
      allUsers = users;
      applyFiltersAndSort();
      
      // Reset form
      resetAddUserForm();
      alert('User added successfully!');
    }).catch(() => {
      document.getElementById('verifyOTPBtn').disabled = false;
      document.getElementById('verifyOTPBtn').textContent = 'Verify & Add User';
    });
  });

  // Handle Resend OTP
  document.getElementById('resendOTPBtn').addEventListener('click', function() {
    if (!pendingUser) {
      alert('No pending user. Please start over.');
      return;
    }
    
    // Check rate limit
    if (!checkRateLimit()) {
      alert('Too many requests! Please wait a moment.');
      return;
    }
    
    // Generate and send new OTP
    const otp = generateOTP();
    document.getElementById('resendOTPBtn').disabled = true;
    document.getElementById('resendOTPBtn').textContent = 'Sending...';
    
    sendOTP(pendingUser.phone, otp).then(success => {
      document.getElementById('resendOTPBtn').disabled = false;
      document.getElementById('resendOTPBtn').textContent = 'Resend OTP';
      
      if (success) {
        document.getElementById('otpInput').value = '';
        document.getElementById('otpInput').focus();
        alert('New OTP sent! Please check your messages.');
      } else {
        alert('Failed to send OTP. Please try again.');
      }
    });
  });

  // Helper function to reset add user form
  function resetAddUserForm() {
    document.getElementById('userName').value = '';
    document.getElementById('userPhone').value = '';
    document.getElementById('otpInput').value = '';
    document.getElementById('otpSection').style.display = 'none';
    document.getElementById('userName').disabled = false;
    document.getElementById('userPhone').disabled = false;
    document.getElementById('addUserBtn').style.display = 'block';
    document.getElementById('addUserBtn').textContent = 'Send OTP & Add User';
    pendingUser = null;
  }

  // Auto-format phone number as user types
  document.getElementById('userPhone').addEventListener('blur', function(e) {
    const phone = e.target.value;
    if (phone) {
      const formatted = validatePhone(phone);
      e.target.value = formatted;
    }
  });

  // Handle Bulk Message Form Toggle
  document.getElementById('toggleBulkForm').addEventListener('click', toggleBulkForm);

  // Handle Bulk Message Form
  document.getElementById('bulkMessageForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const message = document.getElementById('bulkMessage').value;
    
    // Validate message
    const validatedMessage = validateMessage(message);
    if (!validatedMessage) {
      alert('Please enter a valid message.');
      return;
    }
    
    if (confirm(`Send this message to all ${allUsers.length} users?`)) {
      sendBulkMessage(validatedMessage);
      document.getElementById('bulkMessage').value = '';
      toggleBulkForm(); // Hide form after sending
    }
  });

  // Handle Search Input
  document.getElementById('searchInput').addEventListener('input', function(e) {
    searchUsers(e.target.value);
  });

  // Handle Sort Select
  document.getElementById('sortSelect').addEventListener('change', function(e) {
    applyFiltersAndSort();
  });
});

// Make functions available globally for onclick handlers
window.sendMessage = sendMessage;
window.editUser = editUser;
window.deleteUser = deleteUser;

