// 1.5 Mi cuenta · Datos personales (el correo no es editable; el teléfono solo se comparte al cerrar un acuerdo).
import { useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import useForm from '../../../hooks/useForm';
import { nameRule, phoneRule } from '../../../utils/validators';
import { FormField } from '../../../components/shared';

const rules = { nombres: nameRule('nombres'), apellidos: nameRule('apellidos'), telefono: phoneRule };
const aValores = u => ({ nombres: u.nombres, apellidos: u.apellidos, telefono: u.telefono || '' });

export default function PersonalDataForm() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const form = useForm(aValores(user), rules);
  const { values, errors, handleChange, handleBlur } = form;
  const cambiado = JSON.stringify(values) !== JSON.stringify(aValores(user));

  // Si los datos cambian en otra pestaña y no hay edición en curso, se muestran los nuevos.
  useEffect(() => { if (!cambiado) form.reset(aValores(user)); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const guardar = async e => {
    e.preventDefault();
    if (form.validateAll()) return showToast('No pudimos guardar. Revisa los campos marcados.', 'error');
    const patch = { nombres: values.nombres.trim(), apellidos: values.apellidos.trim(), telefono: values.telefono.trim() };
    try {
      await updateProfile(patch);
      form.reset(patch);
      showToast('Los cambios de tu cuenta se guardaron correctamente.');
    } catch (err) {
      Object.entries(err.errores || {}).forEach(([campo, msg]) => form.setFieldError(campo, msg));
      showToast(`No pudimos guardar. ${err.message}`, 'error');
    }
  };

  return (
    <form className="card" onSubmit={guardar} noValidate>
      <h2>Datos personales</h2>
      <div className="row2">
        <FormField label="Nombres" name="nombres" value={values.nombres} onChange={handleChange} onBlur={handleBlur} error={errors.nombres} />
        <FormField label="Apellidos" name="apellidos" value={values.apellidos} onChange={handleChange} onBlur={handleBlur} error={errors.apellidos} />
      </div>
      <div className="row2">
        <FormField label="Correo institucional" name="correo" type="email" value={user.correo} readOnly hint="No editable." />
        <FormField label="Teléfono de contacto" name="telefono" type="tel" placeholder="987 654 321"
          hint="Solo se comparte al cerrarse un acuerdo."
          value={values.telefono} onChange={handleChange} onBlur={handleBlur} error={errors.telefono} />
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" disabled={!cambiado} onClick={() => form.reset(aValores(user))}>Descartar</button>
        <button type="submit" className="btn btn-primary" disabled={!cambiado}>Guardar cambios</button>
      </div>
    </form>
  );
}
