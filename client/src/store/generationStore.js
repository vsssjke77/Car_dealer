import {makeAutoObservable} from "mobx";

export default class GenerationStore{
    constructor() {
        this._generations = []
        this._generationsForModel = []

        makeAutoObservable(this);
    }

    setGenerations(generations) {
        this._generations = generations;
    }
    setGenerationsForModel(generations) {
        this._generationsForModel = generations;
    }

    get generations() {
        return this._generations.slice().sort((a, b) => a.id - b.id);
    }
    get generationsForModel() {
        return this._generationsForModel.slice().sort((a, b) => a.id - b.id);
    }
    getGenerationTitleById(id) {
        const generation = this._generations.find(generation => generation.id === id);
        return generation ? generation.title : null;
    }

}