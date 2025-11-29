import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ResponsePayload } from '../../interfaces/core/response-payload.interface';
import { Rmr } from '../../interfaces/common/rmr.interface';
import { FilterData } from "../../interfaces/gallery/filter-data";

const API_TAG = environment.apiBaseLink + '/api/rmr/';


@Injectable({
  providedIn: 'root'
})
export class RmrService {

  constructor(
    private httpClient: HttpClient
  ) {
  }

  /**
   * addRmr
   * insertManyRmr
   * getAllRmrs
   * getRmrById
   * updateRmrById
   * updateMultipleRmrById
   * deleteRmrById
   * deleteMultipleRmrById
   */

  addRmr(data: Rmr) {
    return this.httpClient.post<ResponsePayload>
    (API_TAG + 'add', data);
  }


  getAllRmrs(filterData: FilterData, searchQuery?: string) {
    let params = new HttpParams();
    if (searchQuery) {
      params = params.append('q', searchQuery);
    }
    return this.httpClient.post<{ data: Rmr[], count: number, success: boolean }>(API_TAG + 'get-all-by-shop', filterData, {params});
  }

  getRmrById(id: string, select?: string) {
    let params = new HttpParams();
    if (select) {
      params = params.append('select', select);
    }
    return this.httpClient.get<{ data: Rmr, message: string, success: boolean }>(API_TAG + 'get-by-id/' + id, {params});
  }

  updateRmrById(id: string, data: Rmr) {
    return this.httpClient.put<{ message: string, success: boolean }>(API_TAG + 'update/' + id, data);
  }

  updateMultipleRmrById(ids: string[], data: Rmr) {
    const mData = {...{ids: ids}, ...data}
    return this.httpClient.put<ResponsePayload>(API_TAG + 'update-multiple', mData);
  }

  deleteRmrById(id: string, checkUsage?: boolean) {
    let params = new HttpParams();
    if (checkUsage) {
      params = params.append('checkUsage', checkUsage);
    }
    return this.httpClient.delete<ResponsePayload>(API_TAG + 'delete/' + id, {params});
  }

  deleteMultipleRmrById(ids: string[], checkUsage?: boolean) {
    let params = new HttpParams();
    if (checkUsage) {
      params = params.append('checkUsage', checkUsage);
    }
    return this.httpClient.post<ResponsePayload>(API_TAG + 'delete-multiple', {ids: ids}, {params});
  }

  deleteAllTrashByShop( checkUsage?: boolean) {
    let params = new HttpParams();
    if (checkUsage) {
      params = params.append('checkUsage', checkUsage);
    }
    return this.httpClient.post<ResponsePayload>(API_TAG + 'delete-all-trash-by-shop', {params});
  }
}
