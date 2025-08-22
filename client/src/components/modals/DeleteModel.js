import React, { useContext, useEffect, useState } from 'react';
import { Button, Form, Modal, Spinner } from 'react-bootstrap';
import { Context } from '../../index';
import { deleteModel, fetchModelsForBrand } from '../../http/modelAPI';
import { observer } from 'mobx-react-lite';
import { toast } from 'react-toastify';
import Select from 'react-select';
import { fetchDeletionSummary } from '../../http/utilsAPI';
import ConfirmDeleteModal from '../modals/ConfirmDeleteModal';

const DeleteModel = observer(({ show, onHide, onModelChanged }) => {
  const { brand, model } = useContext(Context);
  const [selectedBrandId, setSelectedBrandId] = useState(0);
  const [selectedModelOption, setSelectedModelOption] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [relations, setRelations] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const brandOptions = brand.brands.map((b) => ({ value: b.id, label: b.title }));
  const modelOptions = model.modelsForBrand.map((m) => ({ value: m.id, label: m.title }));

  useEffect(() => {
    if (!selectedModelOption || !selectedModelOption.value) {
      setRelations(null);
      return;
    }
    setChecking(true);
    fetchDeletionSummary('model', selectedModelOption.value)
      .then(setRelations)
      .catch(() => toast.error("Не удалось получить связи для выбранной модели"))
      .finally(() => setChecking(false));
  }, [selectedModelOption]);

  const handleSelectBrand = async (brandId) => {
    if (isNaN(brandId) || brandId === 0) {
      setSelectedBrandId(0);
      setSelectedModelOption(null);
      model.setModelsForBrand([]);
      return;
    }
    setSelectedBrandId(brandId);
    const models = await fetchModelsForBrand(brandId);
    model.setModelsForBrand(models);
    setSelectedModelOption(null);
  };

  const handleDeleteClick = () => {
    if (!selectedModelOption) {
      toast.error('Выберите модель для удаления');
      return;
    }
    setShowConfirmModal(true);
  };

  const handleConfirmDelete = async () => {
    try {
      setLoading(true);
      await deleteModel(selectedModelOption.value);
      toast.success('Модель удалена');
      onModelChanged();
      handleClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ошибка при удалении модели');
    } finally {
      setLoading(false);
      setShowConfirmModal(false);
    }
  };

  const handleClose = () => {
    setSelectedBrandId(0);
    setSelectedModelOption(null);
    model.setModelsForBrand([]);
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
    generations: ['поколение', 'поколения', 'поколений'],
    cars: ['машина', 'машины', 'машин'],
    maintenances: ['запись ТО', 'записи ТО', 'записей ТО'],
    reserves: ['запись на тест-драйв', 'записи на тест-драйв', 'записей на тест-драйв'],
    usedInMaintenances: ['использование в ТО', 'использования в ТО', 'использований в ТО']
  };

  return (
    <>
      <Modal show={show} onHide={handleClose} size="lg" centered dialogClassName="rounded-4 shadow text-dark">
        <Modal.Header closeButton>
          <Modal.Title>Удалить модель</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Марка</Form.Label>
              <Select
                options={brandOptions}
                value={brandOptions.find((option) => option.value === selectedBrandId) || null}
                onChange={(selectedOption) => {
                  if (selectedOption) {
                    handleSelectBrand(selectedOption.value);
                  } else {
                    handleSelectBrand(0);
                  }
                }}
                isClearable
                placeholder="Выберите марку"
                classNamePrefix="react-select"
                isDisabled={loading}
              />
            </Form.Group>

            <Form.Group>
              <Form.Label>Модель</Form.Label>
              <Select
                options={modelOptions}
                value={selectedModelOption}
                onChange={setSelectedModelOption}
                isClearable
                placeholder="Выберите модель"
                classNamePrefix="react-select"
                isDisabled={!selectedBrandId || loading}
              />
            </Form.Group>
          </Form>

          {checking && <Spinner animation="border" variant="primary" className="mt-3" />}

          {relations && Object.values(relations).some(count => count > 0) && (
            <div className="mt-4 text-danger">
              <strong>⚠ У модели будет удалено:</strong>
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
          <Button variant="danger" onClick={handleDeleteClick} disabled={loading || !selectedModelOption}>
            Удалить
          </Button>
        </Modal.Footer>
      </Modal>

      <ConfirmDeleteModal
        show={showConfirmModal}
        onHide={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmDelete}
        entityName="модель"
        entityLabel={selectedModelOption?.label}
        relations={relations}
        loading={loading}
      />
    </>
  );
});

export default DeleteModel;
