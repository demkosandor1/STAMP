using System.ComponentModel.DataAnnotations;
// itt tarolja a http keresek bejovo es visszadatt parametereit
namespace StampService.Models
{
    public class LoginRequest
    {
        [Required]
        public string usr_name { get; set; } = string.Empty;

       //  [Required]
        public string usr_plainpwd { get; set; } = string.Empty;


    }

    public class LoginResponse
    {
        public int usr_id { get; set; }
        public int usr_shop_id { get; set; }
        public string usr_name { get; set; } = string.Empty;
        public string? usr_longname { get; set; }
        public string? usr_email { get; set; }
        public int usr_rank { get; set; }
        public int? usr_expire { get; set; }
        
     //   public int? usr_ninxcsilyen { get; set; }

    }
}