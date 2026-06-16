// ==========================================
// 1. GLOBAL VARIABLES & CONFIG
// ==========================================
const API_URL = 'http://localhost:5000/api';
let token = localStorage.getItem('token') || null;
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

const authScreen = document.getElementById('authScreen');
const feedScreen = document.getElementById('feedScreen');
const authForm = document.getElementById('authForm');
const nameField = document.getElementById('nameField');
const authTitle = document.getElementById('authTitle');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authToggleLink = document.getElementById('authToggleLink');
const logoutBtn = document.getElementById('logoutBtn');

let isLoginMode = true;

// ==========================================
// 2. SCREEN INITIALIZATION
// ==========================================
function checkAuthState() {
    if (token && currentUser) {
        authScreen.classList.add('hidden');
        feedScreen.classList.remove('hidden');
        logoutBtn.classList.remove('hidden');
        fetchAllPosts();
    } else {
        authScreen.classList.remove('hidden');
        feedScreen.classList.add('hidden');
        logoutBtn.classList.add('hidden');
    }
}

// ==========================================
// 3. TOGGLE BETWEEN LOGIN & REGISTER
// ==========================================
authToggleLink.addEventListener('click', () => {
    isLoginMode = !isLoginMode;
    if (isLoginMode) {
        authTitle.innerText = 'Login to Your Account';
        authSubmitBtn.innerText = 'Login';
        nameField.classList.add('hidden');
        authToggleLink.innerText = "Don't have an account? Register here";
    } else {
        authTitle.innerText = 'Create a Free Account';
        authSubmitBtn.innerText = 'Register';
        nameField.classList.remove('hidden');
        authToggleLink.innerText = 'Already have an account? Login here';
    }
});

// ==========================================
// 4. AUTH SUBMIT HANDLER
// ==========================================
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('authEmail').value;
    const password = document.getElementById('authPassword').value;
    const name = document.getElementById('regName').value;

    const endpoint = isLoginMode ? '/auth/login' : '/auth/register';
    const bodyData = isLoginMode ? { email, password } : { name, email, password };

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bodyData)
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || 'Something went wrong');

        localStorage.setItem('token', data.token);
        localStorage.setItem('currentUser', JSON.stringify({ id: data._id, name: data.name, email: data.email }));
        
        token = data.token;
        currentUser = { id: data._id, name: data.name, email: data.email };

        authForm.reset();
        checkAuthState();

    } catch (error) {
        alert(error.message);
    }
});

// ==========================================
// 5. LOGOUT LOGIC
// ==========================================
logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    token = null;
    currentUser = null;
    checkAuthState();
});

// ==========================================
// 6. FETCH ALL POSTS (UPDATED WITH DELETE UI)
// ==========================================
async function fetchAllPosts() {
    try {
        const response = await fetch(`${API_URL}/posts`, { method: 'GET' });
        const posts = await response.json();

        if (!response.ok) throw new Error(posts.message);

        const postsContainer = document.getElementById('postsContainer');
        postsContainer.innerHTML = '';

        if (posts.length === 0) {
            postsContainer.innerHTML = '<p style="text-align:center; color:gray; margin-top:20px;">No posts available yet.</p>';
            return;
        }

        posts.forEach(post => {
            const currentUserId = currentUser?.id || currentUser?._id;
            const hasLiked = post.likes.includes(currentUserId);
            
            // Check kya yeh post current user ki hai?
            const isPostOwner = post.user && post.user._id === currentUserId;

            // Comments list render karna aur check karna ke har comment kiska hai
            let commentsHTML = '';
            post.comments.forEach(comment => {
                const isCommentOwner = comment.user === currentUserId;
                commentsHTML += `
                    <div class="comment-wrapper">
                        <div class="comment">
                            <strong>${comment.name}</strong>
                            ${comment.text}
                        </div>
                        ${isCommentOwner ? `<button class="delete-comment-btn" onclick="deleteComment('${post._id}', '${comment._id}')" title="Delete Comment">Un-send</button>` : ''}
                    </div>
                `;
            });

            const postCard = document.createElement('div');
            postCard.className = 'card';
            postCard.innerHTML = `
                <div class="post-header">
                    <div class="post-user-info">
                        <h4>${post.user ? post.user.name : 'Unknown User'}</h4>
                        <span>${new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                    ${isPostOwner ? `<button class="delete-post-btn" onclick="deletePost('${post._id}')" title="Delete Post">🗑️ Delete</button>` : ''}
                </div>
                <div class="post-content">${post.content}</div>
                ${post.image ? `<img src="${post.image}" class="post-image" alt="Post Image">` : ''}
                
                <div class="post-actions">
                    <button class="action-btn ${hasLiked ? 'liked' : ''}" onclick="toggleLike('${post._id}')">
                        👍 ${hasLiked ? 'Liked' : 'Like'} (${post.likes.length})
                    </button>
                    <button class="action-btn">💬 Comment (${post.comments.length})</button>
                </div>

                <div class="comments-section">
                    <div class="comment-input-box">
                        <input type="text" id="commInput_${post._id}" placeholder="Write a comment...">
                        <button class="btn" style="background:#007bff; color:white; padding:5px 10px;" onclick="submitComment('${post._id}')">Send</button>
                    </div>
                    <div id="commentsContainer_${post._id}">
                        ${commentsHTML}
                    </div>
                </div>
            `;
            postsContainer.appendChild(postCard);
        });

    } catch (error) {
        console.error('Error fetching posts:', error.message);
    }
}

// ==========================================
// 7. CREATE A NEW POST
// ==========================================
const postForm = document.getElementById('postForm');
postForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const content = document.getElementById('postContent').value;
    const image = document.getElementById('postImage').value;

    try {
        const response = await fetch(`${API_URL}/posts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ content, image })
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message);

        postForm.reset();
        fetchAllPosts();
    } catch (error) {
        alert(error.message);
    }
});

// ==========================================
// 8. TOGGLE LIKE INTERACTION
// ==========================================
async function toggleLike(postId) {
    try {
        const response = await fetch(`${API_URL}/posts/${postId}/like`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message);
        }
        fetchAllPosts();
    } catch (error) {
        alert(error.message);
    }
}

// ==========================================
// 9. SUBMIT A COMMENT
// ==========================================
async function submitComment(postId) {
    const inputElement = document.getElementById(`commInput_${postId}`);
    const text = inputElement.value;

    if (!text) return alert('Comment text cannot be empty!');

    try {
        const response = await fetch(`${API_URL}/posts/${postId}/comment`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ text })
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message);
        }

        inputElement.value = '';
        fetchAllPosts();
    } catch (error) {
        alert(error.message);
    }
}

// ==========================================
// 10. DELETE POST API CALL (NEW)
// ==========================================
async function deletePost(postId) {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
        const response = await fetch(`${API_URL}/posts/${postId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message);

        fetchAllPosts();
    } catch (error) {
        alert(error.message);
    }
}

// ==========================================
// 11. DELETE COMMENT API CALL (NEW)
// ==========================================
async function deleteComment(postId, commentId) {
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
        const response = await fetch(`${API_URL}/posts/${postId}/comment/${commentId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message);

        fetchAllPosts();
    } catch (error) {
        alert(error.message);
    }
}

// App start init
checkAuthState();