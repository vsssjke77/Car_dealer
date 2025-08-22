import React, { useContext, useEffect, useState } from 'react';
import { Button, Form, Modal, Spinner } from 'react-bootstrap';
import { Context } from '../../index';
import { deleteGeneration } from '../../http/generationAPI';
import { toast } from 'react-toastify';
import { observer } from 'mobx-react-lite';
import Select from 'react-select';
import { fetchDeletionSummary } from '../../http/utilsAPI';
import ConfirmDeleteModal from '../modals/ConfirmDeleteModal';

const DeleteGeneration = observer(({ show, onHide, onGenerationChanged }) => {
  const { brand, model, generation } = useContext(Context);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [selectedModel, setSelectedModel] = useState(null);
  const [selectedGeneration, setSelectedGeneration] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [relations, setRelations] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const brandOptions = brand.brands.map((b) => ({ value: b.id, label: b.title }));
  const modelOptions = model.modelsForBrand.map((m) => ({ value: m.id, label: m.title }));
  const generationOptions = generation.generationsForModel.map((g) => ({
    value: g.id,
    label: `${g.title} (${g.start_year || '?'}–${g.end_year || '?'})`,
  }));

  useEffect(() => {
    if (!selectedGeneration) {
      setRelations(null);
      return;
    }
    setChecking(true);
    fetchDeletionSummary('generation', selectedGeneration.value)
      .then(setRelations)
      .catch(() => toast.error('Не удалось получить связи для выбранного поколения'))
      .finally(() => setChecking(false));
  }, [selectedGeneration]);

  const handleSelectBrand = (selected) => {
    setSelectedBrand(selected);
    setSelectedModel(null);
    setSelectedGeneration(null);
    if (selected) {
      const filteredModels = model.models.filter((m) => m.brand_id === selected.value);
      model.setModelsForBrand(filteredModels);
    } else {
      model.setModelsForBrand([]);
    }
    generation.setGenerationsForModel([]);
  };

  const handleSelectModel = (selected) => {
    setSelectedModel(selected);
    setSelectedGeneration(null);
    if (selected) {
      const gens = generation.generations.filter((g) => g.model_id === selected.value);
      generation.setGenerationsForModel(gens);
    } else {
      generation.setGenerationsForModel([]);
    }
  };

  const handleDeleteClick = () => {
    if (!selectedGeneration) {
      toast.error('Выберите поколение для удаления');
      return;
    }
    setShowConfirmModal(true);
  };

  const handleConfirmDelete = async () => {
    try {
      setLoading(true);
      await deleteGeneration(selectedGeneration.value);
      toast.success('Поколение удалено');
      handleClose();
      onGenerationChanged();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Ошибка при удалении поколения');
    } finally {
      setLoading(false);
      setShowConfirmModal(false);
    }
  };

  const handleClose = () => {
    setSelectedBrand(null);
    setSelectedModel(null);
    setSelectedGeneration(null);
    model.setModelsForBrand([]);
    generation.setGenerationsForModel([]);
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
    cars: ['машина', 'машины', 'машин'],
    maintenances: ['запись ТО', 'записи ТО', 'записей ТО'],
    reserves: ['запись на тест-драйв', 'записи на тест-драйв', 'записей на тест-драйв']
  };

  return (
    <>
      <Modal show={show} onHide={handleClose} centered size="lg" dialogClassName="rounded-4 shadow text-dark">
        <Modal.Header closeButton>
          <Modal.Title>Удалить поколение</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Марка</Form.Label>
              <Select
                options={brandOptions}
                value={selectedBrand}
                onChange={handleSelectBrand}
                isClearable
                placeholder="Выберите марку"
                classNamePrefix="react-select"
                isDisabled={loading}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Модель</Form.Label>
              <Select
                options={modelOptions}
                value={selectedModel}
                onChange={handleSelectModel}
                isClearable
                placeholder="Выберите модель"
                classNamePrefix="react-select"
                isDisabled={!selectedBrand || loading}
              />
            </Form.Group>

            <Form.Group>
              <Form.Label>Поколение</Form.Label>
              <Select
                options={generationOptions}
                value={selectedGeneration}
                onChange={setSelectedGeneration}
                isClearable
                placeholder="Выберите поколение"
                classNamePrefix="react-select"
                isDisabled={!selectedModel || loading}
              />
            </Form.Group>
          </Form>
          {checking && <Spinner animation="border" variant="primary" className="mt-3" />}

          {relations && Object.values(relations).some(count => count > 0) && (
            <div className="mt-4 text-danger">
              <strong>⚠ У поколения будет удалено:</strong>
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
          <Button variant="danger" onClick={handleDeleteClick} disabled={loading || !selectedGeneration}>
            Удалить
          </Button>
        </Modal.Footer>
      </Modal>

      <ConfirmDeleteModal
        show={showConfirmModal}
        onHide={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmDelete}
        entityName="поколение"
        entityLabel={selectedGeneration?.label}
        relations={relations}
        loading={loading}
      />
    </>
  );
});

export default DeleteGeneration;
