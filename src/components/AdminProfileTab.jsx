import React, { useEffect, useState } from 'react';
import { User, KeyRound, ShieldCheck, UserPlus, Trash2, Save, RefreshCw } from 'lucide-react';
import {
  fetchAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
  createAdminAccount,
  deleteAdminAccount,
} from '../lib/api';

export default function AdminProfileTab({ mode, user, onUserUpdated, t, showToast }) {
  const [profileDraft, setProfileDraft] = useState({
    username: user?.username || '',
    display_name: user?.display_name || '',
    email: user?.email || '',
  });
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    username: '',
    display_name: '',
    email: '',
    password: '',
    role: 'admin',
  });
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  const [resetTarget, setResetTarget] = useState(null);
  const [resetPass, setResetPass] = useState('');
  const [resetting, setResetting] = useState(false);

  const loadProfiles = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminProfile(mode);
      if (data.profile) {
        setProfileDraft({
          username: data.profile.username || '',
          display_name: data.profile.display_name || '',
          email: data.profile.email || '',
        });
      }
      setAdmins(data.admins || []);
    } catch (err) {
      showToast(err.message || 'Could not load admin profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await updateAdminProfile(profileDraft, mode);
      onUserUpdated(updated);
      showToast(t.saved, 'success');
      await loadProfiles();
    } catch (err) {
      showToast(err.message || 'Could not save profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast(t.passwordTooShort, 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast(t.passwordMismatch, 'error');
      return;
    }
    setSavingPassword(true);
    try {
      const res = await changeAdminPassword(
        { current_password: currentPassword, new_password: newPassword },
        mode
      );
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast(res.message || 'Password updated!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not update password', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    if (newAdmin.password.length < 6) {
      showToast(t.passwordTooShort, 'error');
      return;
    }
    setCreatingAdmin(true);
    try {
      await createAdminAccount(newAdmin, mode);
      setNewAdmin({ username: '', display_name: '', email: '', password: '', role: 'admin' });
      setShowAddAdmin(false);
      showToast('Admin account created!', 'success');
      await loadProfiles();
    } catch (err) {
      showToast(err.message || 'Could not create admin', 'error');
    } finally {
      setCreatingAdmin(false);
    }
  };

  const handleResetOtherPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (resetPass.length < 6) {
      showToast(t.passwordTooShort, 'error');
      return;
    }
    setResetting(true);
    try {
      const res = await changeAdminPassword({ target_id: resetTarget.id, new_password: resetPass }, mode);
      setResetTarget(null);
      setResetPass('');
      showToast(res.message || 'Password reset!', 'success');
    } catch (err) {
      showToast(err.message || 'Reset failed', 'error');
    } finally {
      setResetting(false);
    }
  };

  const handleDeleteAdmin = async (admin) => {
    if (!window.confirm(`${t.deleteAdminConfirm}\n\n${admin.username}`)) return;
    try {
      await deleteAdminAccount(admin.id, mode);
      showToast('Admin account deleted', 'success');
      await loadProfiles();
    } catch (err) {
      showToast(err.message || 'Could not delete account', 'error');
    }
  };

  const isSuperAdmin = !user?.role || user.role === 'admin';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        {/* Card 1: Profile Details */}
        <form className="admin-panel" onSubmit={handleSaveProfile}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <User size={20} color="#197b9c" />
            <h2 style={{ margin: 0, color: '#0d4a85', fontSize: '1.15rem' }}>{t.profileHeading}</h2>
          </div>
          <p style={{ margin: '0 0 16px', fontSize: '0.86rem', color: '#566370' }}>{t.profileSub}</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="form-field">
              <label>{t.displayNameLabel}</label>
              <input
                className="input"
                required
                value={profileDraft.display_name}
                onChange={(e) => setProfileDraft({ ...profileDraft, display_name: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>{t.usernameLabel}</label>
              <input
                className="input"
                required
                minLength={3}
                value={profileDraft.username}
                onChange={(e) => setProfileDraft({ ...profileDraft, username: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>{t.emailLabel}</label>
              <input
                className="input"
                type="email"
                value={profileDraft.email}
                onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })}
                placeholder="owner@example.com"
              />
            </div>
            <div style={{ marginTop: 4 }}>
              <button type="submit" className="btn btn-primary" disabled={savingProfile || loading}>
                <Save size={16} />
                {savingProfile ? 'Saving...' : t.saveProfileBtn}
              </button>
            </div>
          </div>
        </form>

        {/* Card 2: Change Own Password */}
        <form className="admin-panel" onSubmit={handleChangePassword}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <KeyRound size={20} color="#dd4765" />
            <h2 style={{ margin: 0, color: '#0d4a85', fontSize: '1.15rem' }}>{t.passwordHeading}</h2>
          </div>
          <p style={{ margin: '0 0 16px', fontSize: '0.86rem', color: '#566370' }}>{t.passwordSub}</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="form-field">
              <label>{t.currentPasswordLabel}</label>
              <input
                className="input"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
              />
            </div>
            <div className="form-field">
              <label>{t.newPasswordLabel}</label>
              <input
                className="input"
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="••••••••"
              />
            </div>
            <div className="form-field">
              <label>{t.confirmPasswordLabel}</label>
              <input
                className="input"
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="••••••••"
              />
            </div>
            <div style={{ marginTop: 4 }}>
              <button type="submit" className="btn btn-rose" disabled={savingPassword}>
                <KeyRound size={16} />
                {savingPassword ? 'Updating...' : t.updatePasswordBtn}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Card 3: Admin Accounts & Password Reset */}
      {isSuperAdmin && (
        <div className="admin-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={20} color="#4e9a18" />
                <h2 style={{ margin: 0, color: '#0d4a85', fontSize: '1.15rem' }}>{t.adminsHeading}</h2>
              </div>
              <p style={{ margin: '3px 0 0', fontSize: '0.86rem', color: '#566370' }}>{t.adminsSub}</p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowAddAdmin((v) => !v)}>
              <UserPlus size={15} /> {t.addAdminBtn}
            </button>
          </div>

          {showAddAdmin && (
            <form
              onSubmit={handleCreateAdmin}
              style={{ background: '#f5f9fb', border: '1px solid #d5e6ed', borderRadius: 12, padding: 16, marginBottom: 16 }}
            >
              <div className="form-grid">
                <div className="form-field">
                  <label>{t.usernameLabel} *</label>
                  <input className="input" required minLength={3} value={newAdmin.username} onChange={(e) => setNewAdmin({ ...newAdmin, username: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>{t.displayNameLabel}</label>
                  <input className="input" value={newAdmin.display_name} onChange={(e) => setNewAdmin({ ...newAdmin, display_name: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>{t.emailLabel}</label>
                  <input className="input" type="email" value={newAdmin.email} onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Role</label>
                  <select className="input" value={newAdmin.role} onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value })}>
                    <option value="admin">Admin (Full Access)</option>
                    <option value="staff">Staff (Catalog Only)</option>
                  </select>
                </div>
                <div className="form-field full">
                  <label>{t.newPasswordLabel} *</label>
                  <input className="input" type="password" required minLength={6} value={newAdmin.password} onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button type="submit" className="btn btn-primary btn-sm" disabled={creatingAdmin}>
                  {creatingAdmin ? 'Creating...' : t.addAdminBtn}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAddAdmin(false)}>
                  {t.cancel}
                </button>
              </div>
            </form>
          )}

          {resetTarget && (
            <form
              onSubmit={handleResetOtherPassword}
              style={{ background: '#fdf2f4', border: '1px solid #f4cbd4', borderRadius: 12, padding: 14, marginBottom: 16, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}
            >
              <div className="form-field" style={{ flex: 1, minWidth: 220 }}>
                <label>New password for <strong>{resetTarget.username}</strong></label>
                <input
                  className="input"
                  type="password"
                  required
                  minLength={6}
                  autoFocus
                  value={resetPass}
                  onChange={(e) => setResetPass(e.target.value)}
                  placeholder="Min 6 characters"
                />
              </div>
              <button type="submit" className="btn btn-rose btn-sm" disabled={resetting}>
                <RefreshCw size={14} /> {resetting ? 'Resetting...' : t.resetPasswordBtn}
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setResetTarget(null); setResetPass(''); }}>
                {t.cancel}
              </button>
            </form>
          )}

          <div className="table-scroll">
            <table className="admin-table" style={{ minWidth: 600 }}>
              <thead>
                <tr>
                  <th>{t.colName}</th>
                  <th>{t.usernameLabel}</th>
                  <th>Role</th>
                  <th>Last Login</th>
                  <th>{t.colActions}</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: 20 }}>Loading...</td></tr>
                ) : (
                  admins.map((a) => {
                    const isSelf = (user?.id && Number(user.id) === Number(a.id)) || user?.username?.toLowerCase() === a.username.toLowerCase();
                    return (
                      <tr key={a.id}>
                        <td>
                          <div style={{ fontWeight: 700, color: '#1c242b' }}>
                            {a.display_name || a.username}{' '}
                            {isSelf && <span className="badge badge-other" style={{ marginLeft: 4 }}>You</span>}
                          </div>
                          {a.email && <div style={{ fontSize: '0.76rem', color: '#566370' }}>{a.email}</div>}
                        </td>
                        <td><code>{a.username}</code></td>
                        <td>
                          <span className={`badge ${a.role === 'staff' ? 'badge-save' : 'badge-rcm'}`}>
                            {a.role || 'admin'}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.8rem', color: '#566370' }}>
                          {a.last_login_at ? new Date(a.last_login_at).toLocaleString() : '—'}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            {!isSelf && (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => { setResetTarget(a); setResetPass(''); }}
                                  title={t.resetPasswordBtn}
                                >
                                  <KeyRound size={14} /> {t.resetPasswordBtn}
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger-soft btn-sm"
                                  onClick={() => handleDeleteAdmin(a)}
                                  aria-label="Delete"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: 14, background: '#f5f3ee', borderRadius: 10, padding: 12, fontSize: '0.82rem', color: '#566370', lineHeight: 1.5 }}>
            <strong>Locked out / Forgot the only admin password?</strong> Run this once from your computer:<br />
            <code>DATABASE_URL="postgresql://..." npm run admin:reset -- admin YourNewPassword</code>
          </div>
        </div>
      )}
    </div>
  );
}
