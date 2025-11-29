import {Component, inject, Input, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {DataTableSelectionBase} from "../../../../mixin/data-table-select-base.mixin";
import {NgForm} from "@angular/forms";
import {Order} from "../../../../interfaces/common/order.interface";
import {Select} from "../../../../interfaces/core/select";
import {DATA_STATUS, ORDER_STATUS} from "../../../../core/utils/app-data";
import {NavBreadcrumb} from "../../../../interfaces/core/nav-breadcrumb.interface";
import {Subscription} from "rxjs";
import {ActivatedRoute, Router} from "@angular/router";
import {MatDialog} from "@angular/material/dialog";
import {UiService} from "../../../../services/core/ui.service";
import {ReloadService} from "../../../../services/core/reload.service";
import {OrderService} from "../../../../services/common/order.service";
import {Clipboard} from "@angular/cdk/clipboard";
import {Pagination} from "../../../../interfaces/core/pagination";
import {FilterData} from "../../../../interfaces/gallery/filter-data";
import {User} from "../../../../interfaces/common/user.interface";

@Component({
  selector: 'app-recent-order',
  templateUrl: './recent-order.component.html',
  styleUrl: './recent-order.component.scss'
})
export class RecentOrderComponent extends DataTableSelectionBase(Component) implements OnInit, OnDestroy {

  @Input() userData!: User;

  // Decorator
  @ViewChild('searchForm') private searchForm: NgForm;
  // Store Data
  override allTableData: Order[] = [];
  private holdPrevUsers: Order[] = [];
  dataStatus: Select[] = DATA_STATUS;
  orderStatus: Select[] = ORDER_STATUS;
  isGalleryOpen: boolean = false;
  isShowFilter: boolean = false;
  galleryImages: string[] = [];
  selectedImageIndex: number = 0;
  todayDate1 = new Date();
  // Pagination
  currentPage = 1;
  totalData = 0;
  dataPerPage = 3;
  totalDataStore = 0;
  defaultFilter: any;
  // Filter
  activeFilter6 = 0; // Initialize with 'Pending' index
  filter = { orderStatus: 'pending' }; // Default filter set to 'Pending'
  private readonly select: any = {
    name: 1,
    orderId: 1,
    phoneNo: 1,
    city: 1,
    paymentType: 1,
    grandTotal: 1,
    checkoutDate: 1,
    shippingAddress: 1,
    orderStatus: 1,
    paymentStatus: 1,
    orderedItems: 1,
    createdAt: 1,
    deliveryDate: 1,
    preferredDate: 1,
    preferredTime: 1,
    preferredDateString: 1,
    deliveryDateString: 1,
  }

  // Search
  private searchUsers: any[] = [];
  searchQuery = null;

  // Sort
  private sortQuery = {createdAt: -1};

  // Loading Control
  isLoading: boolean = true;
  private reqStartTime: Date = null;
  private reqEndTime: Date = null;

  // Active Data Store
  activeSortName: string = null;
  activeSort: number = null;
  activeFilter1: number = null;
  activeFilter2: number = null;
  // activeFilter6: number = null;


  // Nav Data Breadcrumb
  navArray: NavBreadcrumb[] = [
    {name: 'Dashboard', url: `/dashboard`},
    {name: 'All Order', url: null},
  ];

  // Subscriptions
  private subActivateRoute: Subscription;
  private subSearch: Subscription;
  private subReload: Subscription;
  private subDataGetAll: Subscription;
  private subDataDeleteMulti: Subscription;
  private subDataUpdateMulti: Subscription;
  private subGalleryImageView: Subscription;

  // Inject
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly uiService = inject(UiService);
  private readonly reloadService = inject(ReloadService);
  private readonly orderService = inject(OrderService);
  private readonly clipboard = inject(Clipboard);


  ngOnInit() {

    this.setDefaultFilter();

    // Reload Data
    this.subReload = this.reloadService.refreshData$.subscribe(() => {
      if (this.userData) {
        this.getAllOrders();
      }
    });


    // Gallery Image View handle
    this.subGalleryImageView = this.activatedRoute.queryParamMap.subscribe((qParam) => {
      if (!qParam.get('gallery-image-view')) {
        this.closeGallery();
      }
    });

    if (this.userData) {
      this.getAllOrders();
    }

  }



  private setDefaultFilter() {
    this.filter = { orderStatus: 'pending' }; // Set filter to 'Pending'
  }

  /**
   * HTTP REQ HANDLE
   * getAllOrders()
   * deleteMultipleUserById()
   * updateMultipleUserById()
   */
  private getAllOrders() {
    const pagination: Pagination = {
      pageSize: Number(this.dataPerPage),
      currentPage: Number(this.currentPage) - 1
    };

    const filterData: FilterData = {
      pagination: pagination,
      // filter: {...this.filter,...{status: {$ne:'trash'}}},
      filter: {...this.filter, ...{ $or: [
            { user: this.userData?._id }, // Matches if user is provided
            { phoneNo: this.userData?.phoneNo }, // Matches if phoneNo is provided
          ],} },
      select: this.select,
      sort: this.sortQuery
    }

    // Start Request Time
    this.reqStartTime = new Date();

    this.subDataGetAll = this.orderService.getAllOrders(filterData, this.searchQuery)
      .subscribe({
        next: res => {
          this.allTableData = res.data;
          if (this.allTableData && this.allTableData.length) {
            this.allTableData.forEach((m, i) => {
              const index = this.selectedIds.findIndex(f => f === m._id);
              this.allTableData[i].select = index !== -1;
            });

            this.totalData = res.count;
            if (!this.searchQuery) {
              if (this.currentPage === 1) {
                this.holdPrevUsers = res.data;
                this.totalDataStore = res.count;
              }
            }

            this.checkSelectionData();
          }
        },
        error: err => {
          console.log(err)
        }
      })
  }


  /**
   * Filter & Sort Methods
   * sortData()
   * filterData()
   */
  sortData(query: any, type: number, name: string) {
    this.sortQuery = query;
    this.activeSort = type;
    this.activeSortName = name;
    this.getAllOrders();
  }

  filterData(value: any, index: number, type: string) {
    if (type === 'status') {
      this.filter = { ...this.filter, ...{ 'orderStatus': value } };
      this.activeFilter6 = index;
      this.isShowFilter= true;
      this.fetchDataOnFilterChange();
    }
  }

  /**
   * Table & Table Methods
   * onClearDataQuery()
   */
  onClearDataQuery() {
    this.activeFilter6 = 0; // Reset to 'Pending'
    this.setDefaultFilter(); // Reset filter to default value
    this.fetchDataOnFilterChange();
    // Re fetch Data
    if (this.currentPage > 1) {
      this.router.navigate([], {queryParams: {page: 1}}).then();
    } else {
      this.getAllOrders();
    }
  }

  private fetchDataOnFilterChange() {
    // Navigate to page 1 if not on it, or fetch data if on page 1
    if (this.currentPage > 1) {
      this.router.navigate([], { queryParams: { page: 1 } });
    } else {
      this.getAllOrders();
    }
  }


  /**
   * PAGINATION CHANGE
   * onPageChanged()
   */
  public onPageChanged(event: any) {
    this.router.navigate([], {queryParams: {page: event}}).then();
  }

  /**
   * Gallery Image View
   * openGallery()
   * closeGallery()
   * copyToClipboard()
   */
  openGallery(event: any, images: string[], index?: number): void {
    event.stopPropagation();

    if (index) {
      this.selectedImageIndex = index;
    }
    this.galleryImages = images;
    this.isGalleryOpen = true;
    this.router.navigate([], {queryParams: {'gallery-image-view': true}, queryParamsHandling: 'merge'}).then();
  }

  closeGallery(): void {
    this.isGalleryOpen = false;
    this.router.navigate([], {queryParams: {'gallery-image-view': null}, queryParamsHandling: 'merge'}).then();
  }

  copyToClipboard($event: any, text: any): void {
    $event.stopPropagation();
    this.clipboard.copy(text);
    this.uiService.message('Text copied successfully.', 'success');
  }

  /**
   * ON Destroy
   */
  ngOnDestroy() {
    this.subActivateRoute?.unsubscribe();
    this.subReload?.unsubscribe();
    this.subSearch?.unsubscribe();
    this.subDataGetAll?.unsubscribe();
    this.subDataDeleteMulti?.unsubscribe();
    this.subDataUpdateMulti?.unsubscribe();
    this.subGalleryImageView?.unsubscribe();
  }
}
