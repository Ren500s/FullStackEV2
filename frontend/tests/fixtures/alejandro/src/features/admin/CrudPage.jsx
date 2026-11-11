import { useRef, useState } from "react";
import { useStored } from "../../services/useStored";
import { saveRecord, deleteRecord } from "../../services/admin";
import Notice from "../../components/Notice";
import ConfirmDialog from "../../components/ConfirmDialog";
import DataTable from "../../components/DataTable";
export default function CrudPage({ config }) {
  const { value, revision } = useStored(config.key, []);
  const items = value.map(config.normalize);
  const [editor, setEditor] = useState({
    values: { ...config.defaults },
    index: null,
    revision,
  });
  const [errors, setErrors] = useState({}),
    [notice, setNotice] = useState({}),
    [deletion, setDeletion] = useState(null),
    [generation, setGeneration] = useState(0);
  const formRef = useRef(null);
  function reset() {
    setEditor({ values: { ...config.defaults }, index: null, revision });
    setErrors({});
    setGeneration((generation) => generation + 1);
  }
  function edit(record, index) {
    setEditor({ values: { ...record }, index, revision });
    setErrors({});
    setNotice({});
    setGeneration((generation) => generation + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(() =>
      formRef.current?.querySelector("input")?.focus({ preventScroll: true }),
    );
  }
  function submit(event) {
    event.preventDefault();
    try {
      saveRecord(
        config.kind,
        editor.values,
        editor.index,
        editor.index === null ? revision : editor.revision,
      );
      setNotice({
        message:
          editor.index === null
            ? `${config.singular} creado correctamente.`
            : `${config.singular} actualizado correctamente.`,
      });
      reset();
    } catch (error) {
      setErrors(error.fields || {});
      setNotice({ message: error.message, error: true });
      requestAnimationFrame(() =>
        formRef.current?.querySelector('[aria-invalid="true"]')?.focus(),
      );
    }
  }
  function confirmDeletion() {
    try {
      deleteRecord(config.kind, deletion.index, deletion.revision);
      setNotice({ message: `${config.singular} eliminado correctamente.` });
      reset();
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
    setDeletion(null);
  }
  const Form = config.Form;
  return (
    <>
      <header className="admin-header">
        <h1>Administrar {config.noun}</h1>
        <p className="muted mb-0">{config.description}</p>
      </header>
      <Notice error={notice.error}>{notice.message}</Notice>
      <section className="gamer-panel mb-4">
        <h2>
          {editor.index === null
            ? `Crear ${config.singular.toLowerCase()}`
            : `Editar ${config.singular.toLowerCase()}`}
        </h2>
        <form ref={formRef} noValidate onSubmit={submit}>
          <Form
            key={generation}
            values={editor.values}
            errors={errors}
            onChange={(values) => setEditor({ ...editor, values })}
          />
          <div className="actions mt-4">
            <button className="btn btn-gamer" type="submit">
              {editor.index === null
                ? `Guardar ${config.singular.toLowerCase()}`
                : "Guardar cambios"}
            </button>
            <button
              className="btn btn-outline-gamer"
              type="button"
              onClick={reset}
            >
              Cancelar
            </button>
          </div>
        </form>
      </section>
      <DataTable
        items={items}
        columns={config.columns}
        noun={config.noun}
        onEdit={edit}
        onDelete={(record, index) => setDeletion({ record, index, revision })}
        renderDetails={config.details}
        searchableValues={config.search}
      />
      <ConfirmDialog
        open={Boolean(deletion)}
        title={`Eliminar ${config.singular.toLowerCase()}`}
        onCancel={() => setDeletion(null)}
        onConfirm={confirmDeletion}
      >
        <p>
          ¿Deseas eliminar a <strong>{deletion?.record.nombre}</strong>?
        </p>
      </ConfirmDialog>
    </>
  );
}
