export function validateLoginForm({ identifier, password }) {
  const errors = {};
  if (!identifier || !identifier.trim()) {
    errors.identifier = 'Please enter your email or username.';
  }
  if (!password || password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  return errors;
}

export function validateRegisterForm({
  fullName,
  username,
  email,
  password,
  confirmPassword,
}) {
  const errors = {};
  if (!fullName || fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }
  const cleanUser = (username || '').trim().toLowerCase();
  if (!/^[a-z0-9_]{3,30}$/.test(cleanUser)) {
    errors.username =
      'Username must be 3-30 lowercase letters, numbers, or underscores.';
  }
  if (!/^\S+@\S+\.\S+$/.test((email || '').trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!password || password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}
