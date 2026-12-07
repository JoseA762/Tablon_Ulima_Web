// Foto de perfil: PNG, JPG o WEBP hasta 2 MB. Se recorta en cuadrado y se reduce antes de guardarla.
import { useRef } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useDialog } from '../../../context/DialogContext';
import { AVATAR_TYPES, MAX_AVATAR_MB, readFileAsDataUrl, resizeImage } from '../../../utils/image';
import { UserAvatar } from '../../../components/shared';

export default function AvatarUploader({ user }) {
  const { updateProfile } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const inputRef = useRef(null);

  const abrir = () => inputRef.current.click();

  const elegir = async e => {
    const file = e.target.files[0];
    e.target.value = ''; // permite volver a elegir el mismo archivo
    if (!file) return;
    if (!AVATAR_TYPES.test(file.type)) return showToast('Elige una imagen PNG, JPG o WEBP.', 'error');
    if (file.size > MAX_AVATAR_MB * 1024 * 1024) return showToast(`La imagen no debe superar ${MAX_AVATAR_MB} MB.`, 'error');
    try {
      await updateProfile({ foto: await resizeImage(await readFileAsDataUrl(file), 256) });
      showToast('Foto de perfil actualizada.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const quitar = async () => {
    const ok = await confirm({ title: 'Quitar foto de perfil', message: 'Se mostrarán tus iniciales en su lugar.', confirmLabel: 'Quitar foto' });
    if (!ok) return;
    try {
      await updateProfile({ foto: null });
      showToast('Foto eliminada.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="cuenta-avatar">
      <UserAvatar user={user} size="xl" className="cuenta-avatar-edit" role="button" tabIndex={0} title="Cambiar fotografía"
        onClick={abrir} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } }}>
        <span className="cuenta-avatar-overlay" aria-hidden="true"><i className="fa-solid fa-camera" /></span>
      </UserAvatar>
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" tabIndex={-1} onChange={elegir} />
      <div className="cuenta-avatar-actions">
        <button type="button" className="btn-link" onClick={abrir}>Cambiar fotografía</button>
        {user.foto && <button type="button" className="btn-link cuenta-quitar" onClick={quitar}>Quitar</button>}
      </div>
    </div>
  );
}
