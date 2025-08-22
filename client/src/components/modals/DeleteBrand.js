import React, { useContext, useEffect, useState } from 'react';
import { Button, Form, Modal, Spinner } from 'react-bootstrap';
import { deleteBrand } from '../../http/brandAPI';
import { Context } from '../../index';
import { toast } from 'react-toastify';
import Select from 'react-select';
import { fetchDeletionSummary } from '../../http/utilsAPI';
import ConfirmDeleteModal from '../modals/ConfirmDeleteModal';

const DeleteBrand = ({ show, onHide, onBrandChanged }) => {
  const { brand } = useContext(Context);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [relations, setRelations] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const brandOptions = brand.brands.map((b) => ({
    value: b.id,
    label: b.title,
  }));

  useEffect(() => {
    if (!selectedBrand) {
      setRelations(null);
      return;
    }
    setChecking(true);
    fetchDeletionSummary('brand', selectedBrand.value)
      .then(setRelations)
      .catch(() => toast.error('Не удалось получить связи для выбранной марки'))
      .finally(() => setChecking(false));
  }, [selectedBrand]);

  const handleDeleteClick = () => {
    if (!selectedBrand) {
      toast.error('Сначала выберите марку');
      return;
    }
    setShowConfirmModal(true);
  };

  const handleConfirmDelete = async () => {
    try {
      setLoading(true);
      await deleteBrand(selectedBrand.value);
      toast.success('Марка удалена');
      onBrandChanged();
      handleClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ошибка при удалении марки');
    } finally {
      setLoading(false);
      setShowConfirmModal(false);
    }
  };

  const handleClose = () => {
    setSelectedBrand(null);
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
    models: ['модель', 'модели', 'моделей'],
    generations: ['поколение', 'поколения', 'поколений'],
    cars: ['машина', 'машины', 'машин'],
    maintenances: ['запись ТО', 'записи ТО', 'записей ТО'],
    reserves: ['запись на тест-драйв', 'записи на тест-драйв', 'записей на тест-драйв'],
    usedInMaintenances: ['использование в записи ТО', 'использования в записях ТО', 'использований в записях ТО'],
  };

  return (
    <>
      <Modal show={show} onHide={handleClose} centered size="lg" dialogClassName="rounded-4 shadow text-dark">
        <Modal.Header closeButton>
          <Modal.Title>Удалить марку</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Label>Выберите марку для удаления</Form.Label>
              <Select
                options={brandOptions}
                value={selectedBrand}
                onChange={(option) => setSelectedBrand(option)}
                isClearable
                placeholder="Выберите марку"
                classNamePrefix="react-select"
              />
            </Form.Group>
          </Form>
          {checking && <Spinner animation="border" variant="primary" className="mt-3" />}
          {relations && Object.values(relations).some(count => count > 0) && (
                    <div className="mt-4 text-danger">
                        <strong>⚠ У марки будет удалено:</strong>
                        <ul>
                            {Object.entries(relations).map(([key, count]) => {
                                if (!count) return null;
                                const label = labelMap[key] || [key, key, key];
                                return (
                                    <li key={key}>{count} {pluralize(count, label)}</li>
                                );
                            })}
                        </ul>
                        Это действие необратимо. Нажмите "Удалить", чтобы подтвердить.
                    </div>
                )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={loading}>Отмена</Button>
          <Button variant="danger" onClick={handleDeleteClick} disabled={loading || !selectedBrand}>
            Удалить
          </Button>
        </Modal.Footer>
      </Modal>

      <ConfirmDeleteModal
        show={showConfirmModal}
        onHide={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmDelete}
        entityName="марку"
        entityLabel={selectedBrand?.label}
        relations={relations}
        loading={loading}
      />
    </>
  );
};

export default DeleteBrand;
