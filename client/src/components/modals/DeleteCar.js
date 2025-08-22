import React, { useContext, useEffect, useState } from 'react';
import { Button, Modal, Spinner } from "react-bootstrap";
import { deleteCar } from "../../http/carAPI";
import { toast } from "react-toastify";
import { Context } from "../../index";
import { observer } from "mobx-react-lite";
import { fetchDeletionSummary } from '../../http/utilsAPI';
import ConfirmDeleteModal from '../modals/ConfirmDeleteModal';

const DeleteCar = observer(({ show, onHide, car_delete, onCarDeleted }) => {
  const { brand, model, generation } = useContext(Context);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [relations, setRelations] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const brandTitle = brand.getBrandTitleById(car_delete?.brand_id) || '';
  const modelTitle = model.getModelTitleById(car_delete?.model_id) || '';
  const generationTitle = generation.getGenerationTitleById(car_delete?.generation_id) || '';
  const vinShort = car_delete?.vin || '';
  const displayName = `${brandTitle} ${modelTitle} ${generationTitle}`.trim();

  useEffect(() => {
    if (!car_delete?.id) {
      setRelations(null);
      return;
    }
    setChecking(true);
    fetchDeletionSummary('car', car_delete.id)
      .then(setRelations)
      .catch(() => toast.error('Не удалось получить связи для автомобиля'))
      .finally(() => setChecking(false));
  }, [car_delete]);

  const handleDeleteClick = () => {
    if (!car_delete || !car_delete.id) {
      toast.error("Автомобиль не выбран");
      return;
    }
    setShowConfirmModal(true);
  };

  const handleConfirmDelete = async () => {
    try {
      setLoading(true);
      await deleteCar(car_delete.id);
      toast.success("Автомобиль успешно удалён");
      onCarDeleted();
      onHide();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ошибка при удалении автомобиля');
    } finally {
      setLoading(false);
      setShowConfirmModal(false);
    }
  };

  const pluralize = (count, forms) => {
    if (count % 10 === 1 && count % 100 !== 11) return forms[0];
    if ([2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100)) return forms[1];
    return forms[2];
  };

  const labelMap = {
    maintenances: ['запись ТО', 'записи ТО', 'записей ТО'],
    reserves: ['запись на тест-драйв', 'записи на тест-драйв', 'записей на тест-драйв']
  };

  return (
    <>
      <Modal show={show} onHide={onHide} centered size="lg" dialogClassName="rounded-4 shadow text-dark">
        <Modal.Header closeButton>
          <Modal.Title>
            Удаление {displayName} ({vinShort})
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {checking ? (
            <Spinner animation="border" variant="primary" />
          ) : relations && Object.values(relations).some(count => count > 0) ? (
            <div className="text-danger">
              <strong>⚠ С автомобилем будет удалено:</strong>
              <ul>
                {Object.entries(relations).map(([key, count]) => {
                  if (!count) return null;
                  const label = labelMap[key] || [key, key, key];
                  return <li key={key}>{count} {pluralize(count, label)}</li>;
                })}
              </ul>
              <p>Это действие необратимо. Нажмите "Удалить", чтобы подтвердить.</p>
            </div>
          ) : (
            <p>Вы уверены, что хотите удалить автомобиль из базы данных?</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={loading}>
            Нет
          </Button>
          <Button variant="danger" onClick={handleDeleteClick} disabled={loading}>
            {loading ? <Spinner size="sm" animation="border" /> : 'Удалить'}
          </Button>
        </Modal.Footer>
      </Modal>

      <ConfirmDeleteModal
        show={showConfirmModal}
        onHide={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmDelete}
        entityName="автомобиль"
        entityLabel={`${displayName} (${vinShort})`}
        relations={relations}
        loading={loading}
      />
    </>
  );
});

export default DeleteCar;
