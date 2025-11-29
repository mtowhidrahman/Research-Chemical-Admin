import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ResponsePayload } from '../../interfaces/core/response-payload.interface';
import { CorporateUser } from '../../interfaces/common/corporate-user.interface';
import { FilterData } from "../../interfaces/gallery/filter-data";

const API_CORPORATE_USER = environment.apiBaseLink + '/api/corporateUser/';


@Injectable({
  providedIn: 'root'
})
export class CorporateUserService {

  constructor(
    private httpClient: HttpClient
  ) {
  }

  /**
   * addCorporateUser
   * insertManyCorporateUser
   * getAllCorporateUsers
   * getCorporateUserById
   * updateCorporateUserById
   * updateMultipleCorporateUserById
   * deleteCorporateUserById
   * deleteMultipleCorporateUserById
   */

  addCorporateUser(data: CorporateUser) {
    return this.httpClient.post<ResponsePayload>
    (API_CORPORATE_USER + 'add', data);
  }


  getAllCorporateUsers(filterData: FilterData, searchQuery?: string) {
    let params = new HttpParams();
    if (searchQuery) {
      params = params.append('q', searchQuery);
    }
    return this.httpClient.post<{ data: CorporateUser[], count: number, success: boolean }>(API_CORPORATE_USER + 'get-all-by-shop', filterData, {params});
  }

  getCorporateUserById(id: string, select?: string) {
    let params = new HttpParams();
    if (select) {
      params = params.append('select', select);
    }
    return this.httpClient.get<{ data: CorporateUser, message: string, success: boolean }>(API_CORPORATE_USER + 'get-by-id/' + id, {params});
  }

  updateCorporateUserById(id: string, data: CorporateUser) {
    return this.httpClient.put<{ message: string, success: boolean }>(API_CORPORATE_USER + 'update/' + id, data);
  }

  updateMultipleCorporateUserById(ids: string[], data: CorporateUser) {
    const mData = {...{ids: ids}, ...data}
    return this.httpClient.put<ResponsePayload>(API_CORPORATE_USER + 'update-multiple', mData);
  }

  deleteCorporateUserById(id: string, checkUsage?: boolean) {
    let params = new HttpParams();
    if (checkUsage) {
      params = params.append('checkUsage', checkUsage);
    }
    return this.httpClient.delete<ResponsePayload>(API_CORPORATE_USER + 'delete/' + id, {params});
  }

  deleteMultipleCorporateUserById(ids: string[], checkUsage?: boolean) {
    let params = new HttpParams();
    if (checkUsage) {
      params = params.append('checkUsage', checkUsage);
    }
    return this.httpClient.post<ResponsePayload>(API_CORPORATE_USER + 'delete-multiple', {ids: ids}, {params});
  }

  deleteAllTrashByShop( checkUsage?: boolean) {
    let params = new HttpParams();
    if (checkUsage) {
      params = params.append('checkUsage', checkUsage);
    }
    return this.httpClient.post<ResponsePayload>(API_CORPORATE_USER + 'delete-all-trash-by-shop', {params});
  }
}
