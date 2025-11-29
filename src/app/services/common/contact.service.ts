import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Contact } from '../../interfaces/common/contact.interface';
import { FilterData } from '../../interfaces/core/filter-data';
import { ResponsePayload } from '../../interfaces/core/response-payload.interface';

const API_CONTACT = environment.apiBaseLink + '/api/contact/';

@Injectable({
  providedIn: 'root',
})
export class ContactService {
  // Inject
  private readonly httpClient = inject(HttpClient);

  /**
   * addContact
   * getAllContacts
   * getContactById
   */

  addContact(data: Contact) {
    return this.httpClient.post<ResponsePayload>(API_CONTACT + 'add', data);
  }

  getAllContacts(filterData: FilterData, searchQuery?: string) {
    let params = new HttpParams();
    if (searchQuery) {
      params = params.append('q', searchQuery);
    }
    return this.httpClient.post<{
      data: Contact[];
      count: number;
      success: boolean;
    }>(API_CONTACT + 'get-all', filterData, { params });
  }

  getContactById(id: string, select?: string) {
    let params = new HttpParams();
    if (select) {
      params = params.append('select', select);
    }
    return this.httpClient.get<{
      data: Contact;
      message: string;
      success: boolean;
    }>(API_CONTACT + 'get-by/' + id, { params });
  }
}
