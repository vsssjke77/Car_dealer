import React, { useContext, useEffect, useState } from 'react';
import { Button, Form, Modal, Spinner } from 'react-bootstrap';
import { Context } from '../../index';
import { deletePart } from '../../http/partAPI';
import { toast } from 'react-toastify';
import { observer } from 'mobx-react-lite';
import Select from 'react-select';
import { fetchDeletionSummary } from '../../http/utilsAPI';
import ConfirmDeleteModal from '../modals/ConfirmDeleteModal';

const DeletePart = observer(({ show, onHide, onPartChanged }) => {
  const { part } = useContext(Context);
  const [selectedPart, setSelectedPart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [relations, setRelations] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const partOptions = part.parts.map(p => ({ value: p.id, label: p.name }));

  useEffect(() => {
    if (!selectedPart) {
      setRelations(null);
      return;
    }
    setChecking(true);
    fetchDeletionSummary('part', selectedPart.value)
      .then(setRelations)
      .catch(() => toast.error('Не удалось получить связи для выбранной детали'))
      .finally(() => setChecking(false));
  }, [selectedPart]);

  const handleDeleteClick = () => {
    if (!selectedPart) {
      toast.error('Выберите деталь для удаления');
      return;
    }
    setShowConfirmModal(true);
  };

  const handleConfirmDelete = async () => {
    try {
      setLoading(true);
      await deletePart(selectedPart.value);
      toast.success('Деталь удалена');
      handleClose();
      onPartChanged();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Ошибка при удалении детали');
    } finally {
      setLoading(false);
      setShowConfirmModal(false);
    }
  };

  const handleClose = () => {
    setSelectedPart(null);
    setRelations(null);
    setShowConfirmModal(false);
    onHide();
  };

  const pluralize = (count, forms) => {
    if (count % 10 === 1 && count % 100 !== 11) return forms[0];
    if ([2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100)) return forms[1];
    return forms[2];
  };

  const labelMap = {
    usedInMaintenances: ['использование в ТО', 'использования в ТО', 'использований в ТО']
  };

  return (
    <>
      <Modal show={show} onHide={handleClose} centered size="lg" dialogClassName="rounded-4 shadow text-dark">
        <Modal.Header closeButton>
          <Modal.Title>Удалить деталь</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Выберите деталь</Form.Label>
              <Select
                options={partOptions}
                value={selectedPart}
                onChange={setSelectedPart}
                isClearable
                placeholder="Выберите деталь"
                classNamePrefix="react-select"
                isDisabled={loading}
              />
            </Form.Group>
          </Form>

          {checking && <Spinner animation="border" variant="primary" className="mt-3" />}

          {relations && Object.values(relations).some(count => count > 0) && (
            <div className="mt-4 text-danger">
              <strong>⚠ У детали будет удалено:</strong>
              <ul>
                {Object.entries(relations).map(([key, count]) => {
                  if (!count) return null;
                  const label = labelMap[key] || [key, key, key];
                  return (
                    <li key={key}>{count} {pluralize(count, label)}</li>
                  );
                })}
              </ul>
              <p>Это действие необратимо. Нажмите "Удалить", чтобы подтвердить.</p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={loading}>
            Отмена
          </Button>
          <Button
            variant="danger"
            onClick={handleDeleteClick}
            disabled={loading || !selectedPart}
          >
            Удалить
          </Button>
        </Modal.Footer>
      </Modal>

      <ConfirmDeleteModal
        show={showConfirmModal}
        onHide={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmDelete}
        entityName="деталь"
        entityLabel={selectedPart?.label}
        relations={relations}
        loading={loading}
      />
    </>
  );
});

export default DeletePart;
