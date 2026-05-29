/**
 * Mockup in Figma erstellt von: Mladen R.
 * Extraktion des Codes, Erweiterungen und Anbindung an das Backend: Teodor G.
 */

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, User as UserIcon, Plus, Edit2, Trash2, X, Shield, Eye, Settings as SettingsIcon, Search, Loader, Globe, CheckCircle } from 'lucide-react';
import api from '../api';

type UserRole = 'Admin' | 'Operator' | 'Viewer';

export interface User {
  userId?: number;
  username: string;
  email: string;
  role: string;
  language?: string;
  createdAt: string;
  lastLogin?: string;
  active: boolean;
}

export function UserManagementPage({ users: initialUsers }: { users: User[] }) {
  const { t } = useTranslation();
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Operator' as string,
    language: 'de' as string,
  });

  useEffect(() => {
    setUsers(initialUsers);
  }, [initialUsers]);

  const openModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        name: user.username,
        email: user.email,
        password: '',
        role: user.role,
        language: user.language || 'de',
      });
    } else {
      setEditingUser(null);
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'Operator',
        language: 'de',
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    setFormData({ name: '', email: '', password: '', role: 'Operator', language: 'de' });
    setEmailError('');
  };

  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isValidEmail(formData.email)) {
      setEmailError(t('userManagement.modal.emailError'));
      return;
    }

    if (formData.password && formData.password.length < 6) {
      setErrorMessage(t('userManagement.modal.passwordError'));
      setIsLoading(false);
      return;
    }
    setEmailError('');
    setIsLoading(true);

    
    
    try {
      if (editingUser) {
        const response = await api.put(`/api/users/${editingUser.userId}`, {
          username: formData.name,
          email: formData.email,
          role: formData.role,
          language: formData.language,
          ...(formData.password && { password: formData.password })
        });

        if (response.status === 200) {
          setUsers(users.map(u => 
            u.userId === editingUser.userId 
              ? { ...u, username: formData.name, email: formData.email, role: formData.role, language: formData.language }
              : u
          ));
        } else if (response.status === 400) {
          setErrorMessage(t('userManagement.modal.updateError'));
        }
      } else {
        const response = await api.post('/api/users', {
          username: formData.name,
          password: formData.password,
          email: formData.email,
          role: formData.role,
          language: formData.language,
        });

        if (response.status === 201  || response.status === 200) {
          setUsers([...users, {
            userId: response.data?.userId || Date.now(),
            username: formData.name, 
            email: formData.email, 
            role: formData.role, 
            language: formData.language,
            createdAt: new Date().toISOString(),
            active: true
          } as User]);
        }
      }
      closeModal();
    } catch (error) {
      console.error('Error:', error);
      setErrorMessage(t('userManagement.modal.createError'));
      setTimeout(() => setErrorMessage(''), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = (id: number) => {
    api.delete(`/api/users/${id}`).then(response => {
      if (response.status === 201 || response.status === 200 || response.status === 204) {
        setUsers(users.map(u => 
          u.userId === id ? { ...u, active: !u.active } : u
        ));
      }
    });
    setDeleteConfirmId(null);
  };

  const getRoleIcon = (role: string) => {
    switch (role.toLowerCase()) {
      case 'admin': return <Shield className="w-4 h-4" />;
      case 'operator': return <SettingsIcon className="w-4 h-4" />;
      case 'viewer': return <Eye className="w-4 h-4" />;
      default: return <UserIcon className="w-4 h-4" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role.toLowerCase()) {
      case 'admin': return 'bg-red-100 text-red-700 border-red-200';
      case 'operator': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      case 'viewer': return 'bg-slate-100 text-slate-700 border-slate-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getFlagEmoji = (langCode: string | undefined) => {
    switch(langCode?.toLowerCase()) {
      case 'en': return '🇬🇧';
      case 'fr': return '🇫🇷';
      case 'de': default: return '🇩🇪';
    }
  };

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  console.log(t('userManagement.title'))

  return (
    <div className="min-h-[calc(100vh)] p-6 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{t('userManagement.title')}</h1>
                <p className="text-sm text-slate-500">{t('userManagement.subtitle')}</p>
              </div>
            </div>
            <button
              onClick={() => openModal()}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-5 h-5" />
              {t('userManagement.newUser')}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder={t('userManagement.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-indigo-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-2xl shadow-lg border border-indigo-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-indigo-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">{t('userManagement.table.user')}</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">{t('userManagement.table.email')}</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">{t('userManagement.table.language')}</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">{t('userManagement.table.role')}</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">{t('userManagement.table.lastLogin')}</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-slate-700 uppercase tracking-wider">{t('userManagement.table.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => (
                  <tr 
                    key={user.userId} 
                    className={`transition-colors ${user.active === false ? 'bg-slate-50' : 'hover:bg-slate-50'}`}
                  >
                    <td className={`px-6 py-4 whitespace-nowrap ${user.active === false ? 'opacity-50 grayscale' : ''}`}>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-indigo-700 font-bold text-sm">
                            {user.username.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <span className="font-semibold text-slate-900">{user.username}</span>
                      </div>
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm text-slate-600 ${user.active === false ? 'opacity-50 grayscale' : ''}`}>
                      {user.email}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm text-slate-600 ${user.active === false ? 'opacity-50 grayscale' : ''}`}>
                      <span className="flex items-center gap-1.5" title={user.language?.toUpperCase() || 'DE'}>
                        {getFlagEmoji(user.language)} <span className="text-xs uppercase font-medium">{user.language || 'de'}</span>
                      </span>
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap ${user.active === false ? 'opacity-50 grayscale' : ''}`}>
                      <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border ${getRoleColor(user.role)}`}>
                        {getRoleIcon(user.role)}
                        <span className="text-xs font-semibold">{user.role}</span>
                      </div>
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm text-slate-600 ${user.active === false ? 'opacity-50 grayscale' : ''}`}>
                      {user.lastLogin || t('userManagement.table.never')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openModal(user)}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title={t('userManagement.actions.edit')}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        
                        {user.active !== false ? (
                          deleteConfirmId === user.userId ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleToggleStatus(user.userId!)}
                                className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                              >
                                {t('userManagement.actions.confirm')}
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-2 py-1 text-xs bg-slate-200 text-slate-700 rounded hover:bg-slate-300 transition-colors"
                              >
                                {t('userManagement.actions.cancel')}
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmId(user.userId!)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title={t('userManagement.actions.deactivate')}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )
                        ) : (
                          <button
                            onClick={() => handleToggleStatus(user.userId!)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title={t('userManagement.actions.activate')}
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">{t('userManagement.empty')}</p>
            </div>
          )}
        </div>

        {/* User Count */}
        <div className="mt-4 text-sm text-slate-500 text-right">
          {t('userManagement.userCount', { filtered: filteredUsers.length, total: users.length })}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-200 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                  {editingUser ? <Edit2 className="w-5 h-5 text-white" /> : <Plus className="w-5 h-5 text-white" />}
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingUser ? t('userManagement.modal.editTitle') : t('userManagement.modal.newTitle')}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            
            <div className="p-6 overflow-y-auto">
              <form id="user-form" onSubmit={handleSubmit} className="space-y-4">
                <div>
                  {errorMessage && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
                  {errorMessage}
                </div>
              )}
                  <label className="block text-sm font-semibold text-slate-700 mb-2">{t('userManagement.modal.name')}</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={isLoading}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all disabled:bg-slate-100 disabled:cursor-not-allowed"
                    placeholder={t('userManagement.modal.namePlaceholder')}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">{t('userManagement.modal.email')}</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      setEmailError('');
                    }}
                    disabled={isLoading}
                    className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent transition-all ${
                      emailError ? 'border-red-300 focus:ring-red-500' : 'border-slate-300 focus:ring-indigo-500'
                    } disabled:bg-slate-100 disabled:cursor-not-allowed`}
                    placeholder={t('userManagement.modal.emailPlaceholder')}
                  />
                  {emailError && <p className="text-sm text-red-600 mt-1">{emailError}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    {editingUser ? t('userManagement.modal.newPasswordOptional') : t('userManagement.modal.password')}
                  </label>
                  <input
                    type="password"
                    required={!editingUser}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    disabled={isLoading}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all disabled:bg-slate-100 disabled:cursor-not-allowed"
                    placeholder={t('userManagement.modal.passwordPlaceholder')}
                  />
                </div>

                {/* Sprachauswahl */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                    <Globe className="w-4 h-4 text-slate-500" /> {t('userManagement.modal.preferredLanguage')}
                  </label>
                  <div className="flex gap-2">
                    {[
                      { code: 'de', label: t('userManagement.modal.languages.de'), flag: '🇩🇪' },
                      { code: 'en', label: t('userManagement.modal.languages.en'), flag: '🇬🇧' },
                      { code: 'fr', label: t('userManagement.modal.languages.fr'), flag: '🇫🇷' }
                    ].map(lang => (
                      <label
                        key={lang.code}
                        className={`flex-1 flex flex-col items-center justify-center py-2 border-2 rounded-xl cursor-pointer transition-all ${
                          isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                        } ${
                          formData.language === lang.code
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                        }`}
                      >
                        <input
                          type="radio"
                          name="language"
                          value={lang.code}
                          checked={formData.language === lang.code}
                          onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                          disabled={isLoading}
                          className="sr-only"
                        />
                        <span className="text-xl mb-1">{lang.flag}</span>
                        <span className="text-xs font-semibold">{lang.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">{t('userManagement.modal.role')}</label>
                  <div className="space-y-2">
                    {(['Admin', 'Operator', 'Viewer'] as UserRole[]).map((role) => (
                      <label
                        key={role}
                        className={`flex items-center gap-3 p-3 border-2 rounded-xl cursor-pointer transition-all ${
                          isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                        } ${
                          formData.role === role ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <input
                          type="radio"
                          name="role"
                          value={role}
                          checked={formData.role === role}
                          onChange={(e) => setFormData({ ...formData, role: e.target.value as string })}
                          disabled={isLoading}
                          className="w-4 h-4 text-indigo-600 accent-indigo-600 disabled:cursor-not-allowed"
                        />
                        <div className="flex items-center gap-2">
                          {getRoleIcon(role)}
                          <div>
                            <div className="font-semibold text-slate-900">{role}</div>
                            <div className="text-xs text-slate-500">
                              {role.toUpperCase() === 'ADMIN' && t('userManagement.modal.roles.adminDesc')}
                              {role.toUpperCase() === 'OPERATOR' && t('userManagement.modal.roles.operatorDesc')}
                              {role.toUpperCase() === 'VIEWER' && t('userManagement.modal.roles.viewerDesc')}
                            </div>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </form>
            </div>

            {/* Modal Footer (Actions) */}
            <div className="p-6 border-t border-slate-200 bg-slate-50 rounded-b-2xl shrink-0">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isLoading}
                  className="flex-1 px-4 py-2.5 bg-white border border-slate-300 text-slate-700 rounded-xl font-semibold hover:bg-slate-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {t('userManagement.modal.cancel')}
                </button>
                <button
                  type="submit"
                  form="user-form"
                  disabled={isLoading}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      <span>{t('userManagement.modal.saving')}</span>
                    </>
                  ) : (
                    <span>{editingUser ? t('userManagement.modal.save') : t('userManagement.modal.create')}</span>
                  )}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}